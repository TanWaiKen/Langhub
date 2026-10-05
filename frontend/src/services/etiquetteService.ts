/**
 * Cultural Etiquette Guide API service.
 * Fetches etiquette content based on dialect and scenario context.
 */

export interface EtiquetteSection {
  title: string;
  level: string;
  doText: string;
  dontText: string;
}

export interface EtiquetteResponse {
  sections: EtiquetteSection[];
  rawGuide?: string;   // the full cultural_etiquette_guide string from the API
  error?: string;
}

export async function fetchEtiquette(params: {
  dialect: string;
  skill_level?: string;
  preferred_language?: string;
  learning_focus?: string;
  learning_support_needs?: string;
  scenario_text?: string;
}): Promise<EtiquetteResponse> {
  const endpoint = import.meta.env.VITE_ETIQUETTE_ENDPOINT as string | undefined;
  // No etiquette backend deployed — the page falls back to the etiquette in the scenario text
  if (!endpoint) return { sections: [] };

  const body: any = {
    dialect: params.dialect,
    skill_level: params.skill_level || 'Beginner',
    preferred_language: params.preferred_language || 'English',
    learning_focus: params.learning_focus || 'Kopitiam',
    learning_support_needs: params.learning_support_needs || 'Standard Learning',
  };
  if (params.scenario_text) body.scenario_text = params.scenario_text;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      return { sections: [], error: err?.error || `HTTP ${resp.status}` };
    }

    const data = await resp.json();
    const parsed = parseEtiquetteResponse(data);
    // Attach raw guide string if present
    if (data.cultural_etiquette_guide) parsed.rawGuide = data.cultural_etiquette_guide;
    return parsed;
  } catch (e: any) {
    if (e.name === 'AbortError') return { sections: [], error: 'Request timed out' };
    return { sections: [], error: e.message || String(e) };
  }
}

function parseEtiquetteResponse(data: any): EtiquetteResponse {
  // New API format: { dialect, cultural_etiquette_guide: "..." }
  if (data.cultural_etiquette_guide && typeof data.cultural_etiquette_guide === 'string') {
    return parseMarkdownEtiquette(data.cultural_etiquette_guide);
  }
  // Legacy: result string
  if (data.result && typeof data.result === 'string') {
    return parseMarkdownEtiquette(data.result);
  }
  if (data.sections && Array.isArray(data.sections)) {
    return { sections: data.sections };
  }
  if (typeof data === 'string') {
    return parseMarkdownEtiquette(data);
  }
  for (const key of Object.keys(data)) {
    if (typeof data[key] === 'string' && data[key].length > 50) {
      return parseMarkdownEtiquette(data[key]);
    }
  }
  return { sections: getDefaultSections() };
}

function parseMarkdownEtiquette(text: string): EtiquetteResponse {
  // Strip the header line "🎭 CULTURAL ETIQUETTE GUIDE"
  const cleaned = text.replace(/^.*CULTURAL ETIQUETTE GUIDE.*$/m, '').trim();

  // The API returns numbered items: "1. **Title**\n   - body text"
  // Split on numbered list entries: lines starting with a digit + dot
  const itemRegex = /^\d+\.\s+/m;
  if (itemRegex.test(cleaned)) {
    const sections: EtiquetteSection[] = [];
    // Split by numbered entries
    const chunks = cleaned.split(/\n(?=\d+\.\s+)/).filter(c => c.trim());

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i].trim();
      // Extract title: "1. **Title**" or "1. Title"
      const titleMatch = chunk.match(/^\d+\.\s+\*{0,2}([^*\n]+?)\*{0,2}(?:\s*[-–].*)?$/m);
      const title = titleMatch
        ? titleMatch[1].replace(/\*/g, '').trim()
        : `Tip ${i + 1}`;

      // Collect bullet lines
      const bulletLines = chunk
        .split('\n')
        .slice(1) // skip the title line
        .map(l => l.replace(/^[-•*]\s*/, '').replace(/\*\*/g, '').trim())
        .filter(l => l.length > 0);

      // Split bullets into do / don't by keyword
      const doLines: string[] = [];
      const dontLines: string[] = [];
      for (const line of bulletLines) {
        const lower = line.toLowerCase();
        if (lower.includes("don't") || lower.includes('avoid') || lower.includes('never') || lower.includes('refrain')) {
          dontLines.push(line);
        } else {
          doLines.push(line);
        }
      }

      // If no clear split, put first half in do, second in don't
      if (doLines.length === 0 && dontLines.length === 0 && bulletLines.length > 0) {
        const mid = Math.ceil(bulletLines.length / 2);
        doLines.push(...bulletLines.slice(0, mid));
        dontLines.push(...bulletLines.slice(mid));
      }

      sections.push({
        title,
        level: `Level ${i + 1}`,
        doText: doLines.join(' ') || 'Follow local customs respectfully.',
        dontText: dontLines.join(' ') || 'Be mindful of local customs and traditions.',
      });
    }

    if (sections.length > 0) return { sections: sections.slice(0, 4) };
  }

  // Fallback: markdown headers
  const sections: EtiquetteSection[] = [];
  const lines = text.split('\n');
  let currentTitle = '';
  let bodyLines: string[] = [];

  const flush = () => {
    if (!currentTitle) return;
    const doLines: string[] = [];
    const dontLines: string[] = [];
    for (const l of bodyLines) {
      const clean = l.replace(/\*\*/g, '').trim();
      if (!clean) continue;
      const lower = clean.toLowerCase();
      if (lower.includes("don't") || lower.includes('avoid') || lower.includes('never')) {
        dontLines.push(clean);
      } else {
        doLines.push(clean);
      }
    }
    const mid = Math.ceil(bodyLines.length / 2);
    sections.push({
      title: currentTitle.replace(/\*/g, ''),
      level: `Level ${sections.length + 1}`,
      doText: doLines.join(' ') || bodyLines.slice(0, mid).join(' ') || 'Follow local customs.',
      dontText: dontLines.join(' ') || bodyLines.slice(mid).join(' ') || 'Be mindful of local customs.',
    });
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.match(/^🎭/)) continue;
    if (trimmed.match(/^#{1,3}\s+/)) {
      flush();
      currentTitle = trimmed.replace(/^#+\s+/, '').replace(/\*/g, '');
      bodyLines = [];
    } else if (currentTitle) {
      bodyLines.push(trimmed.replace(/^[-•*]\s*/, ''));
    }
  }
  flush();

  return { sections: sections.length > 0 ? sections.slice(0, 4) : getDefaultSections() };
}

function getDefaultSections(): EtiquetteSection[] {
  return [
    {
      title: 'Greetings & Respect',
      level: 'Level 1',
      doText: 'Use both hands when giving or receiving a business card or a gift.',
      dontText: 'Address elders by their first names unless explicitly invited.',
    },
    {
      title: 'Dining Habits',
      level: 'Level 2',
      doText: "Tapping two fingers on the table when someone pours you tea is a silent 'thank you'.",
      dontText: 'Stick your chopsticks vertically into a bowl of rice.',
    },
  ];
}
