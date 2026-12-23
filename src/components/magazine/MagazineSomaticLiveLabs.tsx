import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Compass,
  Copy,
  Flame,
  HeartHandshake,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  LIVE_NIGHT_SESSIONS,
  SOMATIC_BODY_ZONES,
  SOMATIC_SIGNAL_META,
  SOMATIC_TOUCH_STYLE_LABELS,
  type DesireMirrorProfile,
  type LiveNightSessionId,
  type MagazineInteractiveLabState,
  type SomaticSignalState,
  type SomaticTouchStyle,
  type SomaticZoneId,
} from '../../data/magazineInteractiveLab';
import type { ChatDiscussInput } from '../../data/types';
import { toArabicDigits } from '../../game/engine';
import { AtelierSilkSpandrel, RoseDivider } from '../RoseFiligree';

function formatClockArabic(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const mStr = mins < 10 ? `٠${toArabicDigits(mins)}` : toArabicDigits(mins);
  const sStr = secs < 10 ? `٠${toArabicDigits(secs)}` : toArabicDigits(secs);
  return `${mStr}:${sStr}`;
}

export function DesireMirrorBanner({
  mirror,
  role,
  onOpenIssue,
  onOpenFantasy,
  onDiscussInChat,
  onTapFeedback,
}: {
  mirror: DesireMirrorProfile;
  role: 'wife' | 'husband' | null | undefined;
  onOpenIssue?: (issueId: string) => void;
  onOpenFantasy?: (sceneId?: string) => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
}) {
  const isHusband = role === 'husband';
  const [expanded, setExpanded] = useState(false);

  const archetypeTitle = isHusband ? mirror.archetypeTitleHusband : mirror.archetypeTitleWife;
  const insight = isHusband ? mirror.insightHusband : mirror.insightWife;
  const whisper = isHusband ? mirror.prescriptionWhisperHusband : mirror.prescriptionWhisperWife;

  return (
    <section
      aria-label="مرآة البصمة الرغبية"
      className="relative overflow-hidden ad-cut-tile ad-surface-porcelain-soft border border-[#D8B4C0]/80 p-3.5 flex flex-col gap-2.5"
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold ad-contrast-ink-warm">
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="shrink-0 whitespace-nowrap">مرآة بصمتكِ الحية</span>
          <span aria-hidden="true" className="opacity-45 shrink-0">
            ·
          </span>
          <span className="truncate min-w-0 font-bold opacity-85">
            {mirror.signalBasisLabel}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2.5">
          <h3 className="min-w-0 flex-1 font-display-ar text-[14.5px] font-extrabold ad-contrast-ink-primary leading-snug">
            {archetypeTitle}
          </h3>

          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => {
              onTapFeedback?.();
              setExpanded((cur) => !cur);
            }}
            className="min-h-[44px] px-3 ad-cut-chip ad-surface-blush border border-[#E89CB7] hover:border-[#C2185B] text-[11px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
          >
            <span>{expanded ? 'طيّ الوصفة' : 'كشف الوصفة الليلية'}</span>
            <ChevronLeft
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                expanded ? '-rotate-90' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="pt-2.5 border-t border-[#EFCBD7]/65 flex flex-col gap-3">
          <p className="ad-reader-prose text-[12.5px] ad-contrast-ink-body leading-relaxed">
            {insight}
          </p>

          <div className="ad-mag-quote-stage ad-cut-tile p-3 flex flex-col gap-1">
            <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm">
              الهمسة المفصّلة لبصمتكِ الآن:
            </span>
            <p className="font-display-ar text-[14px] font-extrabold ad-contrast-ink-primary leading-relaxed">
              «{whisper}»
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenIssue && (
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onOpenIssue(mirror.recommendedIssueId);
                }}
                className="min-h-[44px] px-3.5 ad-cut-chip ad-surface-porcelain border border-[#E89CB7] hover:border-[#C2185B] text-[11.5px] font-extrabold ad-contrast-ink-primary inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{mirror.recommendedIssueTitle}</span>
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

            {onOpenFantasy && (
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onOpenFantasy(mirror.recommendedFantasyId);
                }}
                className="min-h-[44px] px-3.5 ad-cut-chip ad-surface-porcelain border border-[#E89CB7] hover:border-[#C2185B] text-[11.5px] font-extrabold ad-contrast-ink-primary inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{mirror.recommendedFantasyTitle}</span>
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

            {onDiscussInChat && (
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onDiscussInChat({
                    text: whisper,
                    cardRef: {
                      kind: 'magazine',
                      title: archetypeTitle,
                      subtitle: mirror.signalBasisLabel,
                      badge: 'مرآة البصمة',
                      accentHex: '#C2185B',
                      modeId: 'mode-magazine',
                    },
                  });
                }}
                className="min-h-[44px] px-4 ad-cut-chip bg-[#C2185B] text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>إرسال الوصفة للدردشة</span>
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

const SIGNAL_ORDER: readonly SomaticSignalState[] = ['ignite', 'slow', 'pause'];
const TOUCH_STYLE_ORDER: readonly SomaticTouchStyle[] = ['warm_oil', 'ice_fire', 'firm_hold'];

export function SomaticBodyMapLab({
  role,
  labState,
  onSetZoneSignal,
  onSetTouchStyle,
  onOpenIssue,
  onOpenFantasy,
  onDiscussInChat,
  onTapFeedback,
}: {
  role: 'wife' | 'husband' | null | undefined;
  labState: MagazineInteractiveLabState;
  onSetZoneSignal: (zoneId: SomaticZoneId, signal: SomaticSignalState) => void;
  onSetTouchStyle: (style: SomaticTouchStyle) => void;
  onOpenIssue?: (issueId: string) => void;
  onOpenFantasy?: (sceneId?: string) => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
}) {
  const isHusband = role === 'husband';
  const [selectedZoneId, setSelectedZoneId] = useState<SomaticZoneId>('clitoral_root');
  const [copiedZone, setCopiedZone] = useState<boolean>(false);

  const activeZone = useMemo(
    () => SOMATIC_BODY_ZONES.find((z) => z.id === selectedZoneId) ?? SOMATIC_BODY_ZONES[0],
    [selectedZoneId]
  );

  const activeSignal = labState.zoneSignals[activeZone.id];
  const activeTouchStyle = labState.zoneTouchStyle;
  const whisper = isHusband ? activeZone.whisperHusband : activeZone.whisperWife;

  const ignitedCount = useMemo(
    () => Object.values(labState.zoneSignals).filter((v) => v === 'ignite').length,
    [labState.zoneSignals]
  );

  const copyZoneWhisper = async () => {
    onTapFeedback?.();
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(whisper);
      }
      setCopiedZone(true);
      window.setTimeout(() => setCopiedZone(false), 1600);
    } catch {
      setCopiedZone(false);
    }
  };

  return (
    <section aria-labelledby="lab-bodymap-heading" className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Compass className="w-4 h-4 text-[#C2185B] shrink-0" aria-hidden="true" />
        <h3
          id="lab-bodymap-heading"
          className="font-display-ar text-[15.5px] sm:text-[17px] font-extrabold ad-contrast-ink-primary shrink-0"
        >
          خريطة الأعصاب والبؤر الحية
        </h3>
        <RoseDivider color="#C2185B" className="flex-1 min-w-[20px] opacity-60" />
        <span className="text-[11px] font-extrabold ad-contrast-ink-warm tabular-nums-ar shrink-0">
          {toArabicDigits(ignitedCount)} / {toArabicDigits(SOMATIC_BODY_ZONES.length)} مشتعلة
        </span>
      </div>

      {/* Touch Style Selector */}
      <div
        role="radiogroup"
        aria-label="أسلوب اللمس المقترح"
        className="grid grid-cols-3 gap-2"
      >
        {TOUCH_STYLE_ORDER.map((styleId) => {
          const active = activeTouchStyle === styleId;
          return (
            <button
              key={styleId}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                onTapFeedback?.();
                onSetTouchStyle(styleId);
              }}
              className={`min-h-[44px] px-3 py-2 ad-cut-tile border text-[11.5px] font-extrabold cursor-pointer transition-colors ${
                active
                  ? 'bg-[#C2185B] border-[#C2185B] text-white'
                  : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#C2185B]'
              }`}
            >
              {SOMATIC_TOUCH_STYLE_LABELS[styleId]}
            </button>
          );
        })}
      </div>

      {/* Mobile-First Interactive Map + Detail Panel */}
      <div className="grid grid-cols-1 gap-4 items-stretch">
        {/* Interactive Botanical-Rose Somatic Plate */}
        <div className="relative overflow-hidden ad-cut-card ad-mag-card-sheet ad-atelier-mat border border-[#D8B4C0]/80 p-3 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between text-[10.5px] font-extrabold ad-contrast-ink-secondary">
            <span>اضغطي بؤرةً لاستكشاف عصبها</span>
            <span className="ad-contrast-ink-warm">٨ بوابات حسية</span>
          </div>

          <div className="relative w-full h-[320px] sm:h-[340px] rounded-xl bg-gradient-to-b from-[#FFF7FA] via-[#FDF0F5] to-[#F9E4EC] border border-[#EFCBD7]/70 overflow-hidden">
            {/* Editorial Line-Art Botanical Silhouette SVG */}
            <svg
              viewBox="0 0 240 320"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <defs>
                <radialGradient id="somaticHalo" cx="50%" cy="48%" r="48%">
                  <stop offset="0%" stopColor="#D6286C" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#D6286C" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="120" cy="155" r="106" fill="url(#somaticHalo)" />
              <circle
                cx="120"
                cy="155"
                r="92"
                fill="none"
                stroke="#D8B4C0"
                strokeWidth="0.75"
                strokeDasharray="3 5"
              />
              {/* Graceful Abstract Silhouette */}
              <path
                d="M120 26 C133 26 140 37 137 50 C135 59 131 63 133 70 C148 76 168 86 174 108 C179 125 186 145 186 164 C186 172 178 173 175 162 C170 144 166 125 159 112 C156 126 156 142 150 154 C146 163 156 184 162 204 C169 226 161 258 153 292 M120 26 C107 26 100 37 103 50 C105 59 109 63 107 70 C92 76 72 86 66 108 C61 125 54 145 54 164 C54 172 62 173 65 162 C70 144 74 125 81 112 C84 126 84 142 90 154 C94 163 84 184 78 204 C71 226 79 258 87 292"
                fill="none"
                stroke="#9E194D"
                strokeOpacity="0.48"
                strokeWidth="1.65"
                strokeLinecap="round"
              />
              {/* Fine meridian line */}
              <line
                x1="120"
                y1="52"
                x2="120"
                y2="232"
                stroke="#C2185B"
                strokeOpacity="0.22"
                strokeWidth="1"
                strokeDasharray="2 4"
              />
            </svg>

            {/* 8 Clickable Somatic Hotspots */}
            {SOMATIC_BODY_ZONES.map((zone) => {
              const selected = zone.id === activeZone.id;
              const signal = labState.zoneSignals[zone.id];
              return (
                <button
                  key={zone.id}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`بؤرة ${zone.label}`}
                  onClick={() => {
                    onTapFeedback?.();
                    setSelectedZoneId(zone.id);
                  }}
                  style={{
                    left: `${zone.xPct}%`,
                    top: `${zone.yPct}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute z-10 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#C2185B] rounded-full"
                >
                  <span
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform duration-150 ${
                      selected
                        ? 'scale-115 bg-[#C2185B] border-white text-white shadow-[0_6px_16px_rgba(194,24,91,0.45)]'
                        : signal === 'ignite'
                          ? 'bg-[#D6286C] border-white text-white shadow-sm'
                          : signal === 'slow'
                            ? 'bg-[#8E184B] border-[#F8DCE6] text-white'
                            : signal === 'pause'
                              ? 'bg-[#5A424E] border-[#E8D5DD] text-white'
                              : 'bg-white/95 border-[#C2185B] ad-contrast-ink-warm group-hover:scale-110'
                    }`}
                  >
                    <span className="text-[10px] font-extrabold tabular-nums-ar">
                      {toArabicDigits(SOMATIC_BODY_ZONES.indexOf(zone) + 1)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick Accessible Zone Selector Grid */}
          <div className="grid grid-cols-2 gap-1.5">
            {SOMATIC_BODY_ZONES.map((zone, idx) => {
              const selected = zone.id === activeZone.id;
              const sig = labState.zoneSignals[zone.id];
              return (
                <button
                  key={`list-${zone.id}`}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onTapFeedback?.();
                    setSelectedZoneId(zone.id);
                  }}
                  className={`min-h-[40px] px-2 py-1.5 ad-cut-tile border text-right flex items-center justify-between gap-1 text-[10.5px] font-bold cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#C2185B] border-[#C2185B] text-white'
                      : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#C2185B]'
                  }`}
                >
                  <span className="truncate">
                    {toArabicDigits(idx + 1)}. {zone.label}
                  </span>
                  {sig && (
                    <span
                      className={`text-[9.5px] shrink-0 ${
                        selected ? 'text-white/90' : 'ad-contrast-ink-warm'
                      }`}
                    >
                      {sig === 'ignite' ? 'شرارة' : sig === 'slow' ? 'تمهّل' : 'مؤجّل'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Somatic Zone Deep Panel */}
        <article className="relative overflow-hidden ad-cut-card ad-mag-card-sheet ad-atelier-mat border border-[#D8B4C0]/80 p-4 sm:p-5 flex flex-col justify-between gap-3.5">
          <AtelierSilkSpandrel
            position="top-left"
            className="ad-filigree-card ad-filigree-spandrel opacity-45 z-0"
          />
          <div className="relative z-10 flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#EFCBD7]/65">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm">
                  {activeZone.subtitle}
                  {activeSignal ? ` · ${SOMATIC_SIGNAL_META[activeSignal].shortNote}` : ''}
                </span>
                <h4 className="font-display-ar text-[17px] sm:text-[19px] font-extrabold ad-contrast-ink-primary leading-snug">
                  {activeZone.label}
                </h4>
              </div>
            </div>

            {/* Somatic Nervous Architecture */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                سرّ الأعصاب في هذه البؤرة:
              </span>
              <p className="ad-reader-prose ad-contrast-ink-body leading-relaxed">
                {isHusband ? activeZone.nervousSecretHusband : activeZone.nervousSecretWife}
              </p>
            </div>

            {/* Active Touch Style Execution */}
            <div className="ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] p-3 flex flex-col gap-1">
              <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                طريقة التنفيذ ({SOMATIC_TOUCH_STYLE_LABELS[activeTouchStyle]}):
              </span>
              <p className="text-[12.5px] font-medium ad-contrast-ink-primary leading-relaxed">
                {activeZone.styleInstructions[activeTouchStyle]}
              </p>
            </div>

            {activeZone.hygieneSafetyNote && (
              <p className="text-[11.5px] font-bold ad-contrast-ink-warm inline-flex items-start gap-1.5 leading-relaxed">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{activeZone.hygieneSafetyNote}</span>
              </p>
            )}

            {/* 3-Way Consent Signal Picker */}
            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-[11px] font-extrabold ad-contrast-ink-secondary">
                حدّدي إشارتكِ لهذه البؤرة الليلة:
              </span>
              <div
                role="group"
                aria-label={`إشارة ${activeZone.label}`}
                className="grid grid-cols-3 gap-1.5"
              >
                {SIGNAL_ORDER.map((sig) => {
                  const active = activeSignal === sig;
                  const meta = SOMATIC_SIGNAL_META[sig];
                  const buttonLabel =
                    sig === 'ignite' ? 'شرارة فورية' : meta.label;
                  return (
                    <button
                      key={sig}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        onTapFeedback?.();
                        onSetZoneSignal(activeZone.id, sig);
                      }}
                      className={`min-h-[44px] px-2.5 py-2 ad-cut-chip border text-[11px] font-extrabold cursor-pointer transition-colors ${
                        active
                          ? sig === 'ignite'
                            ? 'bg-[#C2185B] border-[#C2185B] text-white'
                            : sig === 'slow'
                              ? 'bg-[#8E184B] border-[#8E184B] text-white'
                              : 'bg-[#4E3A44] border-[#4E3A44] text-white'
                          : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#C2185B]'
                      }`}
                    >
                      {buttonLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Zone Whisper */}
            <div className="ad-mag-quote-stage ad-cut-tile p-3 flex flex-col gap-1">
              <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm">
                همسة هذه البؤرة:
              </span>
              <p className="font-display-ar text-[14px] font-extrabold ad-contrast-ink-primary leading-relaxed">
                «{whisper}»
              </p>
            </div>
          </div>

          {/* Zone Action Row */}
          <div className="relative z-10 flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFCBD7]/60">
            <button
              type="button"
              onClick={copyZoneWhisper}
              className="min-h-[44px] px-3.5 ad-cut-chip ad-surface-porcelain-soft border border-[#E89CB7] hover:border-[#C2185B] text-[11.5px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedZone ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copiedZone ? 'تم النسخ' : 'نسخ الهمسة'}</span>
            </button>

            {onDiscussInChat && (
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onDiscussInChat({
                    text: whisper,
                    cardRef: {
                      kind: 'magazine',
                      title: `خريطة الجسد: ${activeZone.label}`,
                      subtitle: SOMATIC_TOUCH_STYLE_LABELS[activeTouchStyle],
                      badge: 'خريطة الأعصاب',
                      accentHex: '#C2185B',
                      modeId: 'mode-magazine',
                    },
                  });
                }}
                className="min-h-[44px] px-4 ad-cut-chip bg-[#C2185B] text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>إرسال للدردشة</span>
              </button>
            )}

            {onOpenIssue && (
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onOpenIssue(activeZone.pairedIssueId);
                }}
                className="min-h-[44px] px-3 ad-cut-chip ad-surface-blush border border-[#EFCBD7] hover:border-[#C2185B] text-[11px] font-extrabold ad-contrast-ink-primary inline-flex items-center gap-1 cursor-pointer"
              >
                <span>العدد المرتبط</span>
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

            {onOpenFantasy && (
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onOpenFantasy(activeZone.pairedFantasyId);
                }}
                className="min-h-[44px] px-3 ad-cut-chip ad-surface-blush border border-[#EFCBD7] hover:border-[#C2185B] text-[11px] font-extrabold ad-contrast-ink-primary inline-flex items-center gap-1 cursor-pointer"
              >
                <span>المشهد المصوّر</span>
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}

export function LiveNightSessionLab({
  role,
  labState,
  onMarkSessionComplete,
  onDiscussInChat,
  onTapFeedback,
  motionEnabled = true,
}: {
  role: 'wife' | 'husband' | null | undefined;
  labState: MagazineInteractiveLabState;
  onMarkSessionComplete: (sessionId: LiveNightSessionId) => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
  motionEnabled?: boolean;
}) {
  const isHusband = role === 'husband';
  const [selectedSessionId, setSelectedSessionId] = useState<LiveNightSessionId>('amber_silence');
  const [stageIndex, setStageIndex] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [silkPauseActive, setSilkPauseActive] = useState<boolean>(false);

  const activeSession = useMemo(
    () => LIVE_NIGHT_SESSIONS.find((s) => s.id === selectedSessionId) ?? LIVE_NIGHT_SESSIONS[0],
    [selectedSessionId]
  );

  const activeStage = activeSession.stages[stageIndex] ?? activeSession.stages[0];
  const [secondsLeft, setSecondsLeft] = useState<number>(activeStage.durationSec);

  useEffect(() => {
    setIsRunning(false);
    setSilkPauseActive(false);
    setStageIndex(0);
    setSecondsLeft(activeSession.stages[0].durationSec);
  }, [activeSession]);

  useEffect(() => {
    setSecondsLeft(activeStage.durationSec);
  }, [activeStage]);

  useEffect(() => {
    if (!isRunning || silkPauseActive) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, silkPauseActive]);

  const elapsed = activeStage.durationSec - secondsLeft;
  const breathCycle = activeStage.inhaleSec + activeStage.exhaleSec;
  const cyclePos = elapsed % breathCycle;
  const isInhalePhase = cyclePos < activeStage.inhaleSec;
  const progressRatio =
    activeStage.durationSec > 0 ? Math.min(1, Math.max(0, elapsed / activeStage.durationSec)) : 0;

  const isCompleted = labState.completedSessionIds.includes(activeSession.id);
  const isLastStage = stageIndex >= activeSession.stages.length - 1;

  return (
    <section aria-labelledby="lab-livenight-heading" className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Flame className="w-4 h-4 text-[#C2185B] shrink-0" aria-hidden="true" />
        <h3
          id="lab-livenight-heading"
          className="font-display-ar text-[15.5px] sm:text-[17px] font-extrabold ad-contrast-ink-primary shrink-0"
        >
          وضع الليلة الحيّ · جلسة مسائية موجّهة
        </h3>
        <RoseDivider color="#C2185B" className="flex-1 min-w-[20px] opacity-60" />
      </div>

      {/* 4 Night Arc Pickers */}
      <div
        role="tablist"
        aria-label="اختيار جلسة الليلة الحية"
        className="grid grid-cols-1 gap-2"
      >
        {LIVE_NIGHT_SESSIONS.map((sess) => {
          const active = sess.id === activeSession.id;
          const done = labState.completedSessionIds.includes(sess.id);
          return (
            <button
              key={sess.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                onTapFeedback?.();
                setSelectedSessionId(sess.id);
              }}
              className={`min-h-[58px] p-3 ad-cut-tile border text-right flex flex-col justify-center gap-0.5 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#C2185B] border-[#C2185B] text-white'
                  : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#C2185B]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display-ar text-[13.5px] font-extrabold leading-tight">
                  {sess.title}
                </span>
                {done && (
                  <span className="text-[10px] font-extrabold shrink-0">
                    مكتملة ✓
                  </span>
                )}
              </div>
              <span
                className={`text-[10.5px] leading-snug ${
                  active ? 'text-white/90' : 'ad-contrast-ink-secondary'
                }`}
              >
                {sess.intensityLabel} · {toArabicDigits(sess.stages.length)} مراحل
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Stage Cadence Console */}
      {silkPauseActive ? (
        <article
          aria-label="مساحة الأمان والاحتواء الفوري"
          className="ad-cut-card ad-mag-card-sheet border border-[#C2185B] p-5 flex flex-col gap-3.5"
        >
          <div className="flex items-center gap-2 text-[#9E194D]">
            <HeartHandshake className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h4 className="font-display-ar text-[17px] font-extrabold ad-contrast-ink-primary">
              توقّف «حرير» الآمن · لا عجلة ولا أي التزام الآن
            </h4>
          </div>
          <p className="ad-reader-prose ad-contrast-ink-body leading-relaxed">
            توقّفا في هذه الثانية تماماً كما لو أن الزمن قد سكن. خذا نفَساً بطيئاً معاً، اشربا رشفة ماء، والتفّي في حضنٍ هادئ دافئ حتى يزول أي توتر أو ثقل. بقاؤكِ في هذا الاحتواء هو نجاحٌ كامل لليلة.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                setSilkPauseActive(false);
              }}
              className="min-h-[44px] px-4 ad-cut-chip bg-[#C2185B] text-white text-[12px] font-extrabold cursor-pointer"
            >
              استئناف الجلسة بهدوء
            </button>
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                setSilkPauseActive(false);
                setStageIndex(activeSession.stages.length - 1);
              }}
              className="min-h-[44px] px-4 ad-cut-chip ad-surface-porcelain-soft border border-[#E89CB7] text-[12px] font-extrabold ad-contrast-ink-primary cursor-pointer"
            >
              الانتقال مباشرةً لمرحلة الاحتواء
            </button>
          </div>
        </article>
      ) : (
        <article className="relative overflow-hidden ad-cut-card ad-mag-card-sheet ad-atelier-mat border border-[#D8B4C0]/85 p-4 sm:p-5 flex flex-col gap-4">
          {/* 4-Stage Horizontal Switcher */}
          <div
            role="tablist"
            aria-label="مراحل الجلسة الحية"
            className="grid grid-cols-4 gap-1.5"
          >
            {activeSession.stages.map((st, idx) => {
              const current = idx === stageIndex;
              const passed = idx < stageIndex;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={current}
                  onClick={() => {
                    onTapFeedback?.();
                    setIsRunning(false);
                    setStageIndex(idx);
                  }}
                  className={`min-h-[42px] px-2 py-1.5 ad-cut-tile border text-center text-[11px] font-extrabold tabular-nums-ar cursor-pointer transition-colors ${
                    current
                      ? 'bg-[#C2185B] border-[#C2185B] text-white'
                      : passed
                        ? 'ad-surface-blush border-[#C2185B]/60 ad-contrast-ink-warm'
                        : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-secondary hover:border-[#C2185B]'
                  }`}
                >
                  مرحلة {toArabicDigits(idx + 1)}
                </button>
              );
            })}
          </div>

          {/* Timer + Breath Cadence Split */}
          <div className="grid grid-cols-1 gap-3.5 items-center">
            <div className="flex flex-col items-center justify-center gap-2 p-3 ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7]">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#F4D7E2"
                    strokeWidth="5"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#C2185B"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={264}
                    strokeDashoffset={264 * (1 - progressRatio)}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    aria-live="off"
                    className="font-display-ar text-[19px] font-extrabold ad-contrast-ink-primary tabular-nums-ar"
                  >
                    {formatClockArabic(secondsLeft)}
                  </span>
                  <span className="text-[10px] font-bold ad-contrast-ink-warm">
                    {isRunning
                      ? isInhalePhase
                        ? `شهيق ${toArabicDigits(activeStage.inhaleSec)}ث`
                        : `زفير ${toArabicDigits(activeStage.exhaleSec)}ث`
                      : 'جاهز للبدء'}
                  </span>
                </div>
              </div>

              <span
                className={`text-[10.5px] font-bold text-center ad-contrast-ink-secondary transition-opacity ${
                  motionEnabled && isRunning ? 'opacity-100' : 'opacity-85'
                }`}
              >
                إيقاع: {toArabicDigits(activeStage.inhaleSec)} شهيق ·{' '}
                {toArabicDigits(activeStage.exhaleSec)} زفير
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-0.5">
                <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                  {activeStage.phaseTag}
                </span>
                <h4 className="font-display-ar text-[17px] sm:text-[19px] font-extrabold ad-contrast-ink-primary leading-snug">
                  {activeStage.title}
                </h4>
              </div>

              <p className="ad-reader-prose ad-contrast-ink-body leading-relaxed">
                {isHusband ? activeStage.cueHusband : activeStage.cueWife}
              </p>

              <p className="text-[11.5px] font-bold ad-contrast-ink-warm inline-flex items-start gap-1.5 leading-relaxed">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{activeStage.safetyAnchor}</span>
              </p>
            </div>
          </div>

          {/* Stage Whisper Cue */}
          <div className="ad-mag-quote-stage ad-cut-tile p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
              <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>جملة هذه المرحلة:</span>
              </span>
              <p className="font-display-ar text-[14px] font-extrabold ad-contrast-ink-primary leading-relaxed">
                «{activeStage.whisperLine}»
              </p>
            </div>
            {onDiscussInChat && (
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onDiscussInChat({
                    text: activeStage.whisperLine,
                    cardRef: {
                      kind: 'magazine',
                      title: `${activeSession.title} · ${activeStage.title}`,
                      subtitle: activeStage.phaseTag,
                      badge: 'وضع الليلة الحيّ',
                      accentHex: '#C2185B',
                      modeId: 'mode-magazine',
                    },
                  });
                }}
                className="min-h-[44px] px-3.5 ad-cut-chip ad-surface-porcelain border border-[#E89CB7] hover:border-[#C2185B] text-[11.5px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>همسة للدردشة</span>
              </button>
            )}
          </div>

          {/* Live Playback & Safety Controls */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFCBD7]/65">
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                setIsRunning((r) => !r);
              }}
              className="min-h-[44px] px-4 ad-cut-chip bg-[#C2185B] text-white text-[12px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {isRunning ? (
                <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isRunning ? 'إيقاف مؤقت' : 'بدء مؤقّت المرحلة'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                setIsRunning(false);
                setSecondsLeft(activeStage.durationSec);
              }}
              className="min-h-[44px] px-3.5 ad-cut-chip ad-surface-porcelain-soft border border-[#EFCBD7] hover:border-[#C2185B] text-[11.5px] font-extrabold ad-contrast-ink-primary inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>إعادة الوقت</span>
            </button>

            {!isLastStage ? (
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  setIsRunning(false);
                  setStageIndex((idx) => Math.min(activeSession.stages.length - 1, idx + 1));
                }}
                className="min-h-[44px] px-3.5 ad-cut-chip ad-surface-blush border border-[#E89CB7] hover:border-[#C2185B] text-[11.5px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1 cursor-pointer"
              >
                <span>المرحلة التالية</span>
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                aria-pressed={isCompleted}
                onClick={() => {
                  onTapFeedback?.();
                  setIsRunning(false);
                  onMarkSessionComplete(activeSession.id);
                }}
                className={`min-h-[44px] px-4 ad-cut-chip border text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isCompleted
                    ? 'bg-[#8E184B] border-[#8E184B] text-white'
                    : 'ad-surface-blush border-[#C2185B] ad-contrast-ink-warm hover:bg-[#C2185B] hover:text-white'
                }`}
              >
                <span>{isCompleted ? 'أتممنا هذه الليلة ✓' : 'تثبيت إتمام الجلسة'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                setIsRunning(false);
                setSilkPauseActive(true);
              }}
              className="min-h-[44px] px-3.5 ad-cut-chip ad-surface-porcelain-soft border border-[#9E194D]/45 hover:border-[#C2185B] text-[11.5px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5 cursor-pointer ms-auto"
            >
              <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>حرير · تهدئة فورية</span>
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
