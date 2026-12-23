import { useState } from 'react';
import { Check, Copy, Heart, Trash2, X } from 'lucide-react';
import type { FavoriteItem, FavoriteKind } from '../types';

interface FavoritesDrawerProps {
  open: boolean;
  items: FavoriteItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

const KIND_LABELS: Record<FavoriteKind, string> = {
  whisper: 'همسة',
  verbal: 'كلام جريء',
  phase: 'مرحلة إشعال',
  dare: 'تحدٍّ',
  dossier: 'ملف موسّع',
  issue: 'عدد كامل',
};

export function FavoritesDrawer({ open, items, onClose, onRemove }: FavoritesDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const copyItem = (item: FavoriteItem) => {
    try {
      void navigator.clipboard?.writeText(item.text);
    } catch {
      // Clipboard may be restricted
    }
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#360d21]/55 backdrop-blur-sm flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="مفضّلتكِ الخاصة"
    >
      <aside
        className="sc-enter w-full max-w-md h-full bg-[#fff7fa] border-r border-[#d6286c]/16 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="shrink-0 px-6 py-5 sc-hairline-b flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="sc-font-display text-xl font-bold text-[#360d21] flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#d6286c]" fill="currentColor" aria-hidden="true" />
              <span>مفضّلتكِ الخاصة</span>
            </h2>
            <p className="text-xs text-[#7a465f] sc-tabular">
              {items.length} عناصر محفوظة على جهازكِ فقط
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المفضّلة"
            className="min-h-[42px] min-w-[42px] rounded-xl bg-[#fceef3] text-[#4c1e34] flex items-center justify-center cursor-pointer hover:text-[#360d21]"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto sc-no-scrollbar p-5 space-y-3">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Heart className="w-8 h-8 text-[#7a465f]/40 mx-auto" aria-hidden="true" />
              <p className="text-sm text-[#360d21] font-semibold">قائمتكِ فارغة الآن</p>
              <p className="text-xs text-[#7a465f] leading-relaxed max-w-[30ch] mx-auto">
                اضغطي على أيقونة القلب بجانب أي همسة أو سلم كلام أو مرحلة إشعال لتعودي لها فوراً.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <article key={item.id} className="sc-surface rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[11px] text-[#9e194d]">{KIND_LABELS[item.kind]}</p>
                    <h3 className="text-sm font-bold text-[#360d21] truncate">{item.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label="إزالة من المفضّلة"
                    className="min-h-[36px] min-w-[36px] rounded-lg bg-[#fceef3] text-[#7a465f] hover:text-[#9e194d] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-[#4c1e34] leading-relaxed line-clamp-4">{item.text}</p>
                <button
                  type="button"
                  onClick={() => copyItem(item)}
                  className="min-h-[36px] px-3 rounded-lg bg-[#fceef3] text-xs text-[#360d21] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === item.id ? (
                    <Check className="w-3.5 h-3.5 text-[#1f7a62]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedId === item.id ? 'نُسخت' : 'نسخ'}</span>
                </button>
              </article>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
