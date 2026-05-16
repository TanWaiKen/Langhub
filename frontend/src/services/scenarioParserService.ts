/**
 * Parse scenario markdown response into structured sections
 */

export interface ScenarioData {
  title?: string;
  contextVocabulary: {
    sceneDescription: string[];
    essentialVocabulary: { hanzi: string; pinyin: string; dialect: string }[];
  };
  culturalEtiquette: {
    socialHierarchy: string;
    commonTaboos: string;
    codeSwittchingTip: string;
  };
  pronunciationGuide: {
    title: string;
    subtitle: string;
    phonetics: string[];
  }[];
}

/**
 * Parse markdown response into structured scenario data
 */
export function parseScenarioMarkdown(markdown: string): ScenarioData {
  const data: ScenarioData = {
    title: undefined,
    contextVocabulary: {
      sceneDescription: [],
      essentialVocabulary: [],
    },
    culturalEtiquette: {
      socialHierarchy: '',
      commonTaboos: '',
      codeSwittchingTip: '',
    },
    pronunciationGuide: [],
  };

  const lines = markdown.split('\n');
  let currentSection = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Detect section headers (## or # or ###)
    if (line.match(/^#{1,3}\s+/)) {
      const header = line.replace(/^#+\s+/, '').toLowerCase();

      if (header.includes('context') || header.includes('vocabulary')) {
        currentSection = 'context';
      } else if (header.includes('etiquette') || header.includes('cultural')) {
        currentSection = 'etiquette';
      } else if (header.includes('pronunciation') || header.includes('pronounce')) {
        currentSection = 'pronunciation';
      } else if (header.includes('scene')) {
        currentSection = 'scene';
      } else if (header.includes('essential vocab')) {
        currentSection = 'vocab';
      } else if (header.includes('social hierarchy')) {
        currentSection = 'hierarchy';
      } else if (header.includes('taboo') || header.includes('common taboo')) {
        currentSection = 'taboo';
      } else if (header.includes('code-switch') || header.includes('pro-tip')) {
        currentSection = 'codeswitch';
      }
      continue;
    }

    // Skip empty lines
    if (!line) continue;

    // Parse content based on current section
    if (currentSection === 'context' || currentSection === 'scene') {
      if (line.startsWith('•') || line.startsWith('-') || line.match(/^\d+\./)) {
        const content = line.replace(/^[•\-\d.]\s+/, '').trim();
        if (content) data.contextVocabulary.sceneDescription.push(content);
      }
    } else if (currentSection === 'vocab') {
      // Parse vocabulary entries (Chinese | Pinyin | Dialect format)
      if (line.includes('|')) {
        const parts = line.split('|').map((p) => p.trim());
        if (parts.length >= 3) {
          data.contextVocabulary.essentialVocabulary.push({
            hanzi: parts[0],
            pinyin: parts[1],
            dialect: parts[2],
          });
        }
      }
    } else if (currentSection === 'hierarchy') {
      if (!line.startsWith('#')) {
        data.culturalEtiquette.socialHierarchy += (data.culturalEtiquette.socialHierarchy ? '\n' : '') + line;
      }
    } else if (currentSection === 'taboo') {
      if (!line.startsWith('#')) {
        data.culturalEtiquette.commonTaboos += (data.culturalEtiquette.commonTaboos ? '\n' : '') + line;
      }
    } else if (currentSection === 'codeswitch') {
      if (!line.startsWith('#')) {
        data.culturalEtiquette.codeSwittchingTip += (data.culturalEtiquette.codeSwittchingTip ? '\n' : '') + line;
      }
    } else if (currentSection === 'pronunciation') {
      // Parse pronunciation entries (Title | Subtitle | Phonetics)
      if (line.includes('|') && !line.startsWith('#')) {
        const parts = line.split('|').map((p) => p.trim());
        if (parts.length >= 3) {
          const phoneticsParts = parts[2].split(/\s+/).filter((p) => p);
          data.pronunciationGuide.push({
            title: parts[0],
            subtitle: parts[1],
            phonetics: phoneticsParts,
          });
        }
      }
    }
  }

  return data;
}

/**
 * Store parsed scenario data in sessionStorage as JSON
 */
export function storeScenarioData(data: ScenarioData): void {
  try {
    sessionStorage.setItem('langhub-scenario-data', JSON.stringify(data));
  } catch (e) {
    console.error('Failed to store scenario data:', e);
  }
}

/**
 * Retrieve parsed scenario data from sessionStorage
 */
export function getStoredScenarioData(): ScenarioData | null {
  try {
    const stored = sessionStorage.getItem('langhub-scenario-data');
    return stored ? JSON.parse(stored) : null;
  } catch (e) {
    console.error('Failed to retrieve scenario data:', e);
    return null;
  }
}

/**
 * Clear stored scenario data
 */
export function clearStoredScenarioData(): void {
  try {
    sessionStorage.removeItem('langhub-scenario-data');
  } catch (e) {
    console.error('Failed to clear scenario data:', e);
  }
}
