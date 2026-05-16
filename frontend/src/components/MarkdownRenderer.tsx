/**
 * Simple markdown renderer for scenario text
 * Handles headings (##, ###, etc.) and bold (**text**)
 */

interface MarkdownNode {
  type: 'heading1' | 'heading2' | 'heading3' | 'bold' | 'text' | 'line-break';
  content?: string;
  level?: number;
}

function normalizeMarkdown(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\s*#+\s*$/gm, '')
    .replace(/^(.*\S)\s+#\s*$/gm, '$1')
    .replace(/(?<!^)\s*(\d+\.)\s+/g, '\n$1 ')
    .replace(/(?<!^)\s*(#{1,3}\s+)/g, '\n$1');
}

function renderInlineContent(content: string) {
  const parts = content.split(/(\*\*[^*]+\*\*)/);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-semibold text-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return (
      <span key={index} className="text-on-surface">
        {part}
      </span>
    );
  });
}

function parseMarkdown(text: string): MarkdownNode[] {
  const nodes: MarkdownNode[] = [];
  const lines = normalizeMarkdown(text).split('\n');

  for (const line of lines) {
    if (!line.trim()) {
      nodes.push({ type: 'line-break' });
      continue;
    }

    // Check for headings
    const headingMatch = line.match(/^(#+)\s+(.*)/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingType: 'heading1' | 'heading2' | 'heading3' = 
        level === 1 ? 'heading1' : level === 2 ? 'heading2' : 'heading3';
      const content = headingMatch[2].replace(/\s+#\s*$/, '').trim();
      nodes.push({ type: headingType, content, level });
      continue;
    }

    nodes.push({ type: 'text', content: line });
  }

  return nodes;
}

export function MarkdownRenderer({ text }: { text: string }) {
  const nodes = parseMarkdown(text);

  return (
    <div className="space-y-4 text-on-surface leading-relaxed">
      {nodes.map((node, idx) => {
        switch (node.type) {
          case 'heading1':
            return (
              <h1 key={idx} className="font-headline text-3xl font-bold text-primary mt-6 mb-4">
                {node.content}
              </h1>
            );
          case 'heading2':
            return (
              <h2 key={idx} className="font-headline text-2xl font-bold text-primary-container mt-6 mb-4">
                {node.content}
              </h2>
            );
          case 'heading3':
            return (
              <h3 key={idx} className="font-headline text-xl font-bold text-secondary mt-5 mb-3">
                {node.content}
              </h3>
            );
          case 'text':
            if (node.content?.match(/^\d+\.\s+/)) {
              const [number, ...rest] = node.content.split(/\.\s+/, 2);
              const entryContent = rest.join('. ');

              return (
                <div key={idx} className="flex gap-4 rounded-xl border border-outline-variant/10 bg-surface-container/30 px-4 py-3 shadow-sm">
                  <span className="mt-0.5 min-w-7 text-sm font-bold text-primary">{number}.</span>
                  <div className="flex-1 text-sm md:text-base text-on-surface">
                    {renderInlineContent(entryContent)}
                  </div>
                </div>
              );
            }

            return (
              <p key={idx} className="text-sm md:text-base text-on-surface">
                {renderInlineContent(node.content || '')}
              </p>
            );
          case 'line-break':
            return <div key={idx} className="h-1" />;
          default:
            return null;
        }
      })}
    </div>
  );
}
