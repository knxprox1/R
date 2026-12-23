import { Fragment } from 'react';

interface RichProseProps {
  text: string;
  className?: string;
  strongClassName?: string;
}

function renderInlineBold(paragraph: string, strongClassName: string) {
  const parts = paragraph.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className={strongClassName}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

/**
 * Renders multi-paragraph Arabic prose safely with crisp **bold** highlights and zero raw markdown asterisks.
 */
export function RichProse({
  text,
  className = 'text-sm md:text-base text-[#4c1e34] leading-[1.95]',
  strongClassName = 'text-[#360d21] font-bold',
}: RichProseProps) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="space-y-4">
      {paragraphs.map((p, i) => (
        <p key={i} className={`${className} whitespace-pre-line`}>
          {renderInlineBold(p, strongClassName)}
        </p>
      ))}
    </div>
  );
}
