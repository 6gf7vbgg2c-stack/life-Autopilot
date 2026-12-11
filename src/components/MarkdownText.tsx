import React from 'react';

interface MarkdownTextProps {
  text: string;
}

function renderInline(line: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="px-1.5 py-0.5 rounded bg-[#E9ECEF] dark:bg-[#242830] text-[13px] font-mono"
        >
          {token.slice(1, -1)}
        </code>,
      );
    }
    lastIndex = match.index + token.length;
    idx += 1;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }
  return nodes;
}

export function MarkdownText({ text }: MarkdownTextProps) {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let orderedItems: string[] = [];

  const flushLists = (key: number) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`ul-${key}`} className="list-disc pl-5 space-y-1 my-2">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInline(item, `ul-${key}-${i}`)}
            </li>
          ))}
        </ul>,
      );
      listItems = [];
    }
    if (orderedItems.length > 0) {
      blocks.push(
        <ol key={`ol-${key}`} className="list-decimal pl-5 space-y-1 my-2">
          {orderedItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInline(item, `ol-${key}-${i}`)}
            </li>
          ))}
        </ol>,
      );
      orderedItems = [];
    }
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trimEnd();
    const bulletMatch = /^[-*•]\s+(.+)$/.exec(line.trim());
    const orderedMatch = /^\d+\.\s+(.+)$/.exec(line.trim());
    const headingMatch = /^#{1,3}\s+(.+)$/.exec(line.trim());

    if (bulletMatch) {
      if (orderedItems.length > 0) flushLists(index);
      listItems.push(bulletMatch[1]);
      return;
    }

    if (orderedMatch) {
      if (listItems.length > 0) flushLists(index);
      orderedItems.push(orderedMatch[1]);
      return;
    }

    flushLists(index);

    if (headingMatch) {
      blocks.push(
        <p key={`h-${index}`} className="font-semibold text-[15px] mt-3 mb-1">
          {renderInline(headingMatch[1], `h-${index}`)}
        </p>,
      );
      return;
    }

    if (line.trim() === '') {
      blocks.push(<div key={`sp-${index}`} className="h-2" />);
      return;
    }

    blocks.push(
      <p key={`p-${index}`} className="leading-relaxed">
        {renderInline(line, `p-${index}`)}
      </p>,
    );
  });

  flushLists(lines.length);

  return <div className="text-sm space-y-1 break-words">{blocks}</div>;
}
