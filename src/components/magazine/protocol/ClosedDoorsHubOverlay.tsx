import React, { useEffect, useRef } from 'react';
import { ArrowRight, ChevronLeft, KeyRound, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { useBackOverlay } from '../../../utils/backNavigation';
import { useModalFocusTrap } from '../../../rose-journey/useModalFocusTrap';

interface ClosedDoorsHubOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenOriginalDoor: () => void;
  onOpenSanctuaryDoor?: () => void;
  onOpenRoseJourneyDoor?: () => void;
  onOpenForbiddenDoorV4?: () => void;
  onTapFeedback?: () => void;
}

interface DoorOption {
  id: 'original' | 'sanctuary' | 'rose-journey' | 'forbidden-v4';
  orderLabel: string;
  title: string;
  subtitle: string;
  description: string;
  cta: string;
  badgeText: string;
  accentBg: string;
  accentBorder: string;
  ctaBg: string;
  ctaText: string;
  isDark?: boolean;
  iconBg?: string;
  iconColor?: string;
  badgeColor?: string;
  subtitleColor?: string;
  bodyColor?: string;
  Icon: React.FC<{ className?: string }>;
  onSelect: () => void;
}

function formatDoorsCountLabel(count: number): string {
  if (count === 4) return '٤ أبواب';
  if (count === 3) return '٣ أبواب';
  if (count === 2) return 'بابان';
  return 'باب واحد';
}

function formatDoorsHeadline(count: number): string {
  if (count === 4) return 'أربع بوابات مستقلّة — اختاري مساحتكِ الآن';
  if (count === 3) return 'ثلاث بوابات مستقلّة — اختاري مساحتكِ الآن';
  if (count === 2) return 'بوابتان مستقلّتان — اختاري مساحتكِ الآن';
  return 'بوابتكِ المستقلّة — اختاري مساحتكِ الآن';
}

/**
 * Unified Closed Doors Hub («شاشة الأبواب المغلقة»):
 * Collects all independent Closed Door experiences in one calm rose-silk screen
 * opened from a single button inside the Magazine.
 */
export function ClosedDoorsHubOverlay({
  isOpen,
  onClose,
  onOpenOriginalDoor,
  onOpenSanctuaryDoor,
  onOpenRoseJourneyDoor,
  onOpenForbiddenDoorV4,
  onTapFeedback,
}: ClosedDoorsHubOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const backBtnRef = useRef<HTMLButtonElement | null>(null);

  useBackOverlay(isOpen, 'closed-doors-hub', onClose);
  useModalFocusTrap(isOpen, containerRef, backBtnRef);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const doors: DoorOption[] = [
    {
      id: 'original',
      orderLabel: 'الباب الأول',
      title: 'الباب المغلق (السابق)',
      subtitle: 'النسخة الأصلية داخل المجلة',
      description:
        'النسخة الكلاسيكية السابقة بكل مراحلها وخرائطها وتمارينها المتدرّجة كما هي دون أي تغيير.',
      cta: 'فتح الباب السابق',
      badgeText: 'النسخة الأولى',
      accentBg: 'linear-gradient(135deg, #fff5f9 0%, #ffe6ef 100%)',
      accentBorder: '#dfa0bb',
      ctaBg: '#ab1b53',
      ctaText: '#fff8fa',
      Icon: Lock,
      onSelect: onOpenOriginalDoor,
    },
  ];

  if (onOpenSanctuaryDoor) {
    doors.push({
      id: 'sanctuary',
      orderLabel: 'الباب الثاني',
      title: 'الباب المغلق الجديد',
      subtitle: 'واجهة الملاذ الليلي السابقة',
      description:
        'التجربة المنفصلة السابقة بأقسامها الأربعة وخزنة الهمسات والمهام الليلية دون أي تعديل.',
      cta: 'فتح الباب الجديد',
      badgeText: 'النسخة الثانية',
      accentBg: 'linear-gradient(135deg, #2b1622 0%, #1a0d14 100%)',
      accentBorder: 'rgba(216, 154, 108, 0.55)',
      ctaBg: '#d89a6c',
      ctaText: '#1a0d14',
      isDark: true,
      iconBg: 'bg-white/10',
      iconColor: 'text-[#d89a6c]',
      badgeColor: 'text-[#e7b59e]',
      subtitleColor: 'text-[#e6c9bc]',
      bodyColor: 'text-[#f0e2dc]/90',
      Icon: KeyRound,
      onSelect: onOpenSanctuaryDoor,
    });
  }

  if (onOpenRoseJourneyDoor) {
    doors.push({
      id: 'rose-journey',
      orderLabel: 'الباب الثالث',
      title: 'رحلة الحرير · الباب الوردي',
      subtitle: 'المسار اليومي الموجّه بالثيم الوردي',
      description:
        'رحلة تفاعلية هادئة من ٥ محطّات يومية، لوحة المكابح والمحرّكات، استوديو التنفّس وتذكرة الليلة، والمختارات المشفّرة.',
      cta: 'فتح رحلة الحرير',
      badgeText: 'النسخة الثالثة · وردي',
      accentBg: 'linear-gradient(135deg, #fffafd 0%, #ffdbe9 100%)',
      accentBorder: '#c41e60',
      ctaBg: '#c41e60',
      ctaText: '#fff8fa',
      Icon: Sparkles,
      onSelect: onOpenRoseJourneyDoor,
    });
  }

  if (onOpenForbiddenDoorV4) {
    doors.push({
      id: 'forbidden-v4',
      orderLabel: 'الباب الرابع',
      title: 'الباب المغلق (الإصدار ٤.٠)',
      subtitle: '٤ مراحل · خزنة محلية مشفّرة',
      description:
        'بوابة خصوصية مشفّرة ووضع تصفّح مؤقّت، مساران تكيّفيان مع خرائط تحليلية، المرحلة المعرفية، والمرحلة الرابعة بـ ٤ أجنحة و٩ مسارات و٢٧ تمريناً.',
      cta: 'فتح الإصدار ٤.٠',
      badgeText: 'النسخة الرابعة',
      accentBg: 'linear-gradient(135deg, #3b1426 0%, #220b16 100%)',
      accentBorder: 'rgba(232, 174, 198, 0.55)',
      ctaBg: '#f0bfd2',
      ctaText: '#220b16',
      isDark: true,
      iconBg: 'bg-white/10',
      iconColor: 'text-[#f0bfd2]',
      badgeColor: 'text-[#f3c9da]',
      subtitleColor: 'text-[#e8cfd8]',
      bodyColor: 'text-[#f6eaef]/90',
      Icon: ShieldCheck,
      onSelect: onOpenForbiddenDoorV4,
    });
  }

  return (
    <div
      ref={containerRef}
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="closed-doors-hub-title"
      className="fixed inset-0 z-[65] flex flex-col overflow-hidden bg-[#ffe8f0] text-[#360d21]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 84% 56% at 90% 4%, rgba(232,62,132,0.24) 0%, transparent 62%), radial-gradient(ellipse 86% 60% at 8% 96%, rgba(240,96,152,0.28) 0%, transparent 64%)',
      }}
    >
      {/* Top Bar */}
      <header className="shrink-0 border-b border-[#d6286c]/20 bg-[#fff7fa]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              ref={backBtnRef}
              type="button"
              onClick={() => {
                onTapFeedback?.();
                onClose();
              }}
              aria-label="العودة إلى المجلة"
              className="min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#efcbd7] flex items-center justify-center text-[#360d21] hover:text-[#c41e60] cursor-pointer shrink-0 transition-colors"
            >
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1
                id="closed-doors-hub-title"
                className="font-display-ar text-xl sm:text-2xl font-bold leading-none truncate"
              >
                الأبواب المغلقة
              </h1>
              <p className="text-[11px] font-medium text-[#5e364a] mt-1">
                اختر الباب الذي تريد فتحه — كل باب مستقل بذاته
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#9e194d] tabular-nums-ar whitespace-nowrap shrink-0">
            {formatDoorsCountLabel(doors.length)}
          </span>
        </div>
      </header>

      {/* Doors Grid */}
      <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <p className="text-xs font-bold text-[#9e194d]">مجمّعة في مكان واحد داخل المجلة</p>
            <h2 className="font-display-ar text-2xl sm:text-3xl font-bold [text-wrap:balance]">
              {formatDoorsHeadline(doors.length)}
            </h2>
            <p className="text-sm text-[#5e364a] leading-relaxed">
              جميع الأبواب السابقة محفوظة كما هي دون حذف أو دمج في المحتوى؛ كل بطاقة تفتح بوابتها الكاملة منفصلةً.
            </p>
          </div>

          <div
            className={`grid grid-cols-1 gap-4 sm:gap-5 items-stretch ${
              doors.length >= 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'
            }`}
          >
            {doors.map((door) => {
              const isDark = Boolean(door.isDark);
              const Icon = door.Icon;
              return (
                <article
                  key={door.id}
                  style={{
                    background: door.accentBg,
                    borderColor: door.accentBorder,
                  }}
                  className={`rounded-[26px] border p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-[0_14px_32px_rgba(148,22,74,0.12)] ${
                    isDark ? 'text-[#fbf2ec]' : 'text-[#360d21]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold ${
                          door.badgeColor ?? 'text-[#9e194d]'
                        }`}
                      >
                        {door.orderLabel} · {door.badgeText}
                      </span>
                      <span
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          door.iconBg ?? 'bg-[#c41e60]/10'
                        } ${door.iconColor ?? 'text-[#c41e60]'}`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display-ar text-xl font-bold leading-snug">
                        {door.title}
                      </h3>
                      <p
                        className={`text-xs font-medium mt-0.5 ${
                          door.subtitleColor ?? 'text-[#704158]'
                        }`}
                      >
                        {door.subtitle}
                      </p>
                    </div>

                    <p
                      className={`text-sm leading-relaxed ${
                        door.bodyColor ?? 'text-[#5e364a]'
                      }`}
                    >
                      {door.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      onClose();
                      door.onSelect();
                    }}
                    style={{
                      backgroundColor: door.ctaBg,
                      color: door.ctaText,
                    }}
                    className="min-h-[46px] w-full px-4 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <span>{door.cta}</span>
                    <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
