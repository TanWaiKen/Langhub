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
  const endpoint = 'https://owu2b4fzad.execute-api.us-east-1.amazonaws.com/default/cultural_etiquette';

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
    return parseEtiquetteResponse(data);
  } catch (e: any) {
    if (e.name === 'AbortError') return { sections: [], error: 'Request timed out' };
    return { sections: [], error: e.message || String(e) };
  }
}

function parseEtiquetteResponse(data: any): EtiquetteResponse {
  // The API may return a result string or structured data
  if (data.result && typeof data.result === 'string') {
    return parseMarkdownEtiquette(data.result);
  }
  if (data.sections && Array.isArray(data.sections)) {
    return { sections: data.sections };
  }
  // Try to parse from any text content
  if (typeof data === 'string') {
    return parseMarkdownEtiquette(data);
  }
  // If data has any string field, try to parse it
  for (const key of Object.keys(data)) {
    if (typeof data[key] === 'string' && data[key].length > 50) {
      return parseMarkdownEtiquette(data[key]);
    }
  }
  return { sections: getDefaultSections() };
}

function parseMarkdownEtiquette(text: string): EtiquetteResponse {
  const sections: EtiquetteSection[] = [];
  const lines = text.split('\n');
  let currentTitle = '';
  let doTexts: string[] = [];
  let dontTexts: string[] = [];
  let generalTexts: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.match(/^#{1,3}\s+/)) {
      // Save previous section
      if (currentTitle) {
        sections.push(buildSection(currentTitle, doTexts, dontTexts, generalTexts, sections.length));
      }
      currentTitle = trimmed.replace(/^#+\s+/, '');
      doTexts = [];
      dontTexts = [];
      generalTexts = [];
    } else if (
      trimmed.toLowerCase().includes('do:') ||
      trimmed.toLowerCase().includes('✓') ||
      trimmed.toLowerCase().match(/^[-•]\s*do\b/) ||
      trimmed.toLowerCase().startsWith('yes:') ||
      trimmed.toLowerCase().includes('recommended') ||
      trimmed.toLowerCase().includes('appropriate')
    ) {
      doTexts.push(trimmed.replace(/^[-•✓*]\s*(do:?\s*|yes:?\s*)?/i, ''));
    } else if (
      trimmed.toLowerCase().includes("don't") ||
      trimmed.toLowerCase().includes('✗') ||
      trimmed.toLowerCase().includes('avoid') ||
      trimmed.toLowerCase().includes('never') ||
      trimmed.toLowerCase().includes('inappropriate') ||
      trimmed.toLowerCase().match(/^[-•]\s*don/)
    ) {
      dontTexts.push(trimmed.replace(/^[-•✗*]\s*(don'?t:?\s*)?/i, ''));
    } else if (trimmed.startsWith('-') || trimmed.startsWith('•') || trimmed.startsWith('*')) {
      generalTexts.push(trimmed.replace(/^[-•*]\s*/, ''));
    } else if (currentTitle) {
      generalTexts.push(trimmed);
    }
  }

  // Save last section
  if (currentTitle) {
    sections.push(buildSection(currentTitle, doTexts, dontTexts, generalTexts, sections.length));
  }

  // If no sections were parsed from headers, try splitting by numbered items or paragraphs
  if (sections.length === 0 && text.length > 100) {
    const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 20);
    for (let i = 0; i < Math.min(paragraphs.length, 3); i++) {
      const para = paragraphs[i].trim();
      sections.push({
        title: `Cultural Insight ${i + 1}`,
        level: `Level ${i + 1}`,
        doText: para.slice(0, 200),
        dontText: paragraphs[i + 1]?.trim().slice(0, 200) || 'Be mindful of local customs and traditions.',
      });
    }
  }

  return { sections: sections.length > 0 ? sections.slice(0, 4) : getDefaultSections() };
}

function buildSection(title: string, doTexts: string[], dontTexts: string[], generalTexts: string[], idx: number): EtiquetteSection {
  let doText = doTexts.join(' ').trim();
  let dontText = dontTexts.join(' ').trim();

  // If we only have general texts, split them into do/don't
  if (!doText && !dontText && generalTexts.length > 0) {
    const mid = Math.ceil(generalTexts.length / 2);
    doText = generalTexts.slice(0, mid).join(' ');
    dontText = generalTexts.slice(mid).join(' ') || 'Be mindful of local customs.';
  } else if (!doText && generalTexts.length > 0) {
    doText = generalTexts.join(' ');
  } else if (!dontText && generalTexts.length > 0) {
    dontText = generalTexts.join(' ');
  }

  return {
    title,
    level: `Level ${idx + 1}`,
    doText: doText || 'Follow local customs respectfully.',
    dontText: dontText || 'Avoid assumptions about cultural practices.',
  };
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
