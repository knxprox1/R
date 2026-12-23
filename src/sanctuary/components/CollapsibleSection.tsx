import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleSectionProps {
  kicker?: string;
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  accent?: string;
  children: ReactNode;
}

export function CollapsibleSection({
  kicker,
  title,
  summary,
  defaultOpen = false,
  accent = '#ab3b65',
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="sc-surface rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full p-5 md:p-6 text-right flex items-center justify-between gap-4 hover:bg-[#fff2f7] transition-colors cursor-pointer"
      >
        <div className="min-w-0 space-y-1">
          {kicker && (
            <p className="text-xs font-semibold" style={{ color: accent }}>
              {kicker}
            </p>
          )}
          <h2 className="sc-font-display text-lg md:text-2xl font-bold text-[#360d21]">{title}</h2>
          {summary && <p className="text-xs text-[#7a465f] leading-relaxed">{summary}</p>}
        </div>
        <ChevronDown
          className={`w-5 h-5 text-[#7a465f] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#360d21]' : ''
          }`}
          aria-hidden="true"
        />
      </button>
      {open && <div className="sc-enter px-5 md:px-6 pb-6 pt-5 sc-hairline-t">{children}</div>}
    </section>
  );
}
