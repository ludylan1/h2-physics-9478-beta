import React from 'react';
import katex from 'katex';
import { AlertTriangle, Info } from 'lucide-react';
import { DiagramCard } from './DiagramCard';
import { MarkBadge } from './MarkBadge';

interface RichContentProps {
  content: string;
  highlightKeywords?: boolean;
  className?: string;
}

type Block =
  | { type: 'diagram'; id: string; width: string; caption: string }
  | { type: 'note'; title?: string; body: string }
  | { type: 'trap'; body: string }
  | { type: 'displayMath'; tex: string; trailingMarks: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string };

function renderKatex(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return tex;
  }
}

/** Render inline text containing $...$, **bold**, *italic*, and [M1]/[A1]/[B1]/[C1] pills */
export const InlineRichText: React.FC<{
  text: string;
  highlightKeywords?: boolean;
}> = ({ text, highlightKeywords = false }) => {
  // Tokenize sequentially: math ($...$), mark pills ([M1]/[A1]/[B1]/[C1]), bold (**...**), italic (*...*)
  const tokenRegex =
    /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\[(?:M1|A1|B1|C1)\]|\*\*[^*]+?\*\*|\*[^*\n]+?\*)/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const tok = match[0];
    const k = `tok-${keyIdx++}`;

    if (tok.startsWith('$$') && tok.endsWith('$$')) {
      const html = renderKatex(tok.slice(2, -2), true);
      nodes.push(
        <span
          key={k}
          className="inline-block align-middle"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    } else if (tok.startsWith('$') && tok.endsWith('$')) {
      const html = renderKatex(tok.slice(1, -1), false);
      nodes.push(
        <span
          key={k}
          className="inline-block align-baseline"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    } else if (/^\[(M1|A1|B1|C1)\]$/.test(tok)) {
      nodes.push(<MarkBadge key={k} code={tok.slice(1, -1)} />);
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      const inner = tok.slice(2, -2);
      if (highlightKeywords) {
        nodes.push(
          <strong
            key={k}
            className="rounded bg-amber-100/90 px-1.5 py-0.5 font-semibold text-amber-950 dark:bg-amber-400/20 dark:text-amber-200"
          >
            <InlineRichText text={inner} highlightKeywords={false} />
          </strong>
        );
      } else {
        nodes.push(
          <strong key={k} className="font-semibold text-slate-900 dark:text-white">
            <InlineRichText text={inner} highlightKeywords={false} />
          </strong>
        );
      }
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      const inner = tok.slice(1, -1);
      nodes.push(
        <em key={k} className="italic">
          <InlineRichText text={inner} highlightKeywords={highlightKeywords} />
        </em>
      );
    }

    lastIndex = match.index + tok.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <>{nodes}</>;
};

function unwrapKeepBlocks(raw: string): string {
  // Remove ::: {.keep} or ::: keep wrappers cleanly
  const lines = raw.split(/\r?\n/);
  const out: string[] = [];
  let inKeep = false;
  let nestedDepth = 0;

  for (const ln of lines) {
    const t = ln.trim();
    if (!inKeep && (t === '::: {.keep}' || t === '::: keep')) {
      inKeep = true;
      nestedDepth = 0;
      continue;
    }
    if (inKeep) {
      if (t.startsWith('::: ') && t.length > 3) {
        nestedDepth++;
        out.push(ln);
        continue;
      }
      if (t === ':::') {
        if (nestedDepth > 0) {
          nestedDepth--;
          out.push(ln);
        } else {
          inKeep = false;
        }
        continue;
      }
    }
    out.push(ln);
  }
  return out.join('\n');
}

function parseBlocks(rawInput: string): Block[] {
  const cleaned = unwrapKeepBlocks(rawInput).replace(/\s*\{\.newpage\}/g, '').trim();
  if (!cleaned) return [];

  const lines = cleaned.split(/\r?\n/);
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Diagram block: ::: {.diagram id="..." width="..." caption="..."}
    const diagMatch = trimmed.match(
      /^:::\s*\{\.diagram\s+id="([^"]+)"(?:\s+width="([^"]+)")?(?:\s+caption="([^"]*)")?\}/
    );
    if (diagMatch) {
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        i++;
      }
      i++; // skip closing :::
      blocks.push({
        type: 'diagram',
        id: diagMatch[1],
        width: diagMatch[2] || '55%',
        caption: diagMatch[3] || '',
      });
      continue;
    }

    // 2. Note block: ::: {.note title="..."} or ::: note
    const noteMatch = trimmed.match(/^:::\s*(?:\{\.note(?:\s+title="([^"]+)")?\}|note)$/);
    if (noteMatch) {
      const bodyLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        bodyLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({
        type: 'note',
        title: noteMatch[1],
        body: bodyLines.join('\n').trim(),
      });
      continue;
    }

    // 3. Trap block: ::: trap
    if (trimmed === '::: trap' || trimmed === '::: {.trap}') {
      const bodyLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        bodyLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({
        type: 'trap',
        body: bodyLines.join('\n').trim(),
      });
      continue;
    }

    // 4. Display math block (single line $$...$$ [M1], $$...$$ trailing text, or multiline $$ ... $$)
    if (trimmed.startsWith('$$')) {
      const singleLine = trimmed.match(/^\$\$([\s\S]+?)\$\$\s*((?:\[(?:M1|A1|B1|C1)\]\s*)*)$/);
      if (singleLine) {
        const marks = Array.from(singleLine[2].matchAll(/\[(M1|A1|B1|C1)\]/g)).map((m) => m[1]);
        blocks.push({
          type: 'displayMath',
          tex: singleLine[1],
          trailingMarks: marks,
        });
        i++;
        continue;
      }
      const sameLineWithProse = trimmed.match(/^\$\$([\s\S]+?)\$\$\s+(.+)$/);
      if (sameLineWithProse) {
        blocks.push({
          type: 'displayMath',
          tex: sameLineWithProse[1],
          trailingMarks: [],
        });
        blocks.push({
          type: 'paragraph',
          text: sameLineWithProse[2].trim(),
        });
        i++;
        continue;
      }
      // multiline $$
      const mathLines = [trimmed.slice(2)];
      i++;
      let trailing = '';
      while (i < lines.length) {
        const cur = lines[i].trim();
        const endM = cur.match(/^(.*?)\$\$\s*((?:\[(?:M1|A1|B1|C1)\]\s*)*)$/);
        if (endM) {
          if (endM[1]) mathLines.push(endM[1]);
          trailing = endM[2] || '';
          i++;
          break;
        }
        mathLines.push(lines[i]);
        i++;
      }
      const marks = Array.from(trailing.matchAll(/\[(M1|A1|B1|C1)\]/g)).map((m) => m[1]);
      blocks.push({
        type: 'displayMath',
        tex: mathLines.join('\n'),
        trailingMarks: marks,
      });
      continue;
    }

    // 5. Markdown Table
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
    ) {
      const parseRow = (r: string) =>
        r
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(trimmed);
      i += 2; // skip header and separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // 6. Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i++;
      continue;
    }

    // 7. Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // 8. Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // 9. Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        cur.startsWith(':::') ||
        cur.startsWith('$$') ||
        cur.startsWith('|') ||
        /^#{1,4}\s+/.test(cur) ||
        /^[-*]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur)
      ) {
        break;
      }
      paraLines.push(cur);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    } else {
      // fallback to prevent infinite loop
      i++;
    }
  }

  return blocks;
}

export const RichContent: React.FC<RichContentProps> = ({
  content,
  highlightKeywords = false,
  className = '',
}) => {
  const blocks = parseBlocks(content);

  return (
    <div className={`space-y-3 text-slate-700 dark:text-slate-300 leading-relaxed ${className}`}>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'diagram':
            return (
              <DiagramCard
                key={idx}
                id={block.id}
                width={block.width}
                caption={block.caption}
              />
            );

          case 'note':
            return (
              <div
                key={idx}
                className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-800/70 dark:bg-blue-950/30"
              >
                <div className="flex items-start gap-2.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                  <div className="min-w-0 flex-1">
                    {block.title && (
                      <div className="mb-1 text-xs font-bold uppercase tracking-wide text-blue-800 dark:text-blue-300">
                        {block.title}
                      </div>
                    )}
                    <RichContent content={block.body} className="text-sm" />
                  </div>
                </div>
              </div>
            );

          case 'trap':
            return (
              <div
                key={idx}
                className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-800/70 dark:bg-amber-950/30"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                      Common Examiner Trap
                    </div>
                    <RichContent content={block.body} className="text-sm" />
                  </div>
                </div>
              </div>
            );

          case 'displayMath': {
            const html = renderKatex(block.tex, true);
            return (
              <div key={idx} className="my-2 flex items-center justify-center gap-2 overflow-x-auto">
                <div
                  className="text-slate-900 dark:text-slate-100"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
                {block.trailingMarks.length > 0 && (
                  <span className="shrink-0">
                    {block.trailingMarks.map((m, mi) => (
                      <MarkBadge key={mi} code={m} />
                    ))}
                  </span>
                )}
              </div>
            );
          }

          case 'table':
            return (
              <div
                key={idx}
                className="my-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700"
              >
                <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
                  <thead className="bg-slate-100/90 dark:bg-slate-800/80">
                    <tr>
                      {block.headers.map((h, hi) => (
                        <th
                          key={hi}
                          className="px-3.5 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200"
                        >
                          <InlineRichText text={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                    {block.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className="px-3.5 py-2.5 text-slate-700 dark:text-slate-300"
                          >
                            <InlineRichText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'heading':
            return (
              <h4
                key={idx}
                className="pt-2 text-base font-bold text-slate-900 dark:text-white"
              >
                <InlineRichText text={block.text} />
              </h4>
            );

          case 'ul':
            return (
              <ul key={idx} className="list-disc pl-5 space-y-1.5">
                {block.items.map((item, ii) => (
                  <li key={ii}>
                    <InlineRichText text={item} highlightKeywords={highlightKeywords} />
                  </li>
                ))}
              </ul>
            );

          case 'ol':
            return (
              <ol key={idx} className="list-decimal pl-5 space-y-1.5">
                {block.items.map((item, ii) => (
                  <li key={ii}>
                    <InlineRichText text={item} highlightKeywords={highlightKeywords} />
                  </li>
                ))}
              </ol>
            );

          case 'paragraph':
            return (
              <p key={idx}>
                <InlineRichText text={block.text} highlightKeywords={highlightKeywords} />
              </p>
            );
        }
      })}
    </div>
  );
};
