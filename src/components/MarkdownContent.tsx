import React from 'react';

interface MarkdownContentProps {
  content: string;
}

function renderInlineNodes(text: string, keyPrefix: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]\n]+?,\s*(?:Pg|Page|page|p\.?)\s*\d+\])/g);
  return tokens.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!part) return null;

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-[#140D10] dark:text-[#FAF5F0]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          className="rounded bg-[#EFE4DB] px-1.5 py-0.5 font-mono text-[0.84em] text-[#6B1D2F] dark:bg-[#271B20] dark:text-[#E7A2B5]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const citeMatch = part.match(/^\[([^\]\n]+?),\s*(?:Pg|Page|page|p\.?)\s*(\d+)\]$/);
    if (citeMatch) {
      const fname = citeMatch[1].trim();
      const short = fname.length > 24 ? `${fname.slice(0, 24).trimEnd()}…` : fname;
      return (
        <span
          key={key}
          title={`${fname}, Page ${citeMatch[2]}`}
          className="mx-0.5 inline-flex items-center rounded-md border border-[#C46B82]/45 bg-[#F9E6EC] px-1.5 py-0.5 font-sans text-[11px] font-semibold tabular-nums text-[#6B1D2F] dark:border-[#D98299]/40 dark:bg-[#6B1D2F]/40 dark:text-[#F6CFD9]"
        >
          {short}, p. {citeMatch[2]}
        </span>
      );
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function isTableDivider(line: string): boolean {
  return /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(line.trim());
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const lines = (content || '').replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.includes('|') && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div
          key={`tbl-${i}`}
          className="my-3 overflow-x-auto rounded-lg border border-[#E2D4C8] dark:border-[#34232B]"
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#F1E8DF] text-xs font-semibold text-[#4A1220] dark:bg-[#21171B] dark:text-[#FAF5F0]">
              <tr>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="border-b border-[#E2D4C8] px-3 py-2 dark:border-[#34232B]">
                    {renderInlineNodes(h, `th-${i}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE0D7] bg-[#FAF5F0] dark:divide-[#2C1E24] dark:bg-[#161013]">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#F3EAE2] dark:hover:bg-[#22181C]">
                  {headers.map((_, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 tabular-nums text-[#36282E] dark:text-[#DFCFD5]">
                      {renderInlineNodes(row[cIdx] ?? '', `td-${i}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2];
      const cls =
        level === 1
          ? 'mt-3 mb-1.5 font-display text-lg font-semibold text-[#140D10] dark:text-[#FAF5F0]'
          : level === 2
            ? 'mt-3 mb-1 font-display text-base font-semibold text-[#4A1220] dark:text-[#FAF5F0]'
            : 'mt-2.5 mb-1 font-display text-sm font-semibold text-[#4A1220] dark:text-[#F2DCE2]';
      blocks.push(
        <div key={`h-${i}`} className={cls}>
          {renderInlineNodes(text, `h-${i}`)}
        </div>,
      );
      i += 1;
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-2 list-disc space-y-1.5 pl-5 text-[#2E2126] dark:text-[#E5D7DC]">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineNodes(item, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-2 list-decimal space-y-1.5 pl-5 text-[#2E2126] dark:text-[#E5D7DC]">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineNodes(item, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    const paraLines: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{1,3}\s+/.test(lines[i].trim()) &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isTableDivider(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    blocks.push(
      <p key={`p-${i}`} className="my-2 leading-[1.65] text-[#2E2126] dark:text-[#E5D7DC]">
        {renderInlineNodes(paraLines.join(' '), `p-${i}`)}
      </p>,
    );
  }

  return <div className="space-y-1 text-[15px]">{blocks}</div>;
}
