import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  HeartHandshake,
  MessageCircleHeart,
  Printer,
  RotateCcw,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  CHANGE_ATTRIBUTION_LABELS,
  CHANGE_ATTRIBUTION_OPTIONS,
  INTEREST_SPECTRUM_OPTIONS,
  REFLEX_DRILL_SCENARIOS,
  SESSION_CONTEXT_TAGS,
  type OpenerTone,
  type ProtocolDiagnosis,
  type ProtocolDraftState,
  type SavedProtocolRecord,
} from '../../../data/magazineLiveProtocols';
import type { ChatDiscussInput } from '../../../data/types';
import { toArabicDigits } from '../../../game/engine';
import { ProtocolHistoryTimeline } from './ProtocolHistoryTimeline';
import { ProtocolTransparencyPanel } from './ProtocolTransparencyPanel';
import {
  DualControlMatrixChart,
  InteractiveBodyMap,
  QuadStateBars,
  QuadStateCompassSvg,
  TactileScoreDial,
} from './ProtocolVisuals';

interface ProtocolReportPhaseProps {
  draft: ProtocolDraftState;
  diagnosis: ProtocolDiagnosis;
  history: readonly SavedProtocolRecord[];
  lastSavedRecordId?: string | null;
  savedToast: boolean;
  updateDraft: (updater: (prev: ProtocolDraftState) => ProtocolDraftState) => void;
  onSaveToHistory: () => void;
  onStartFresh: () => void;
  onStartQuickRecheck?: () => void;
  onWipeAll: () => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onClose: () => void;
  onTapFeedback?: () => void;
}

const TONE_TABS: readonly { id: OpenerTone; label: string }[] = [
  { id: 'calm', label: 'هادئة' },
  { id: 'warm', label: 'دافئة' },
  { id: 'direct', label: 'صريحة مباشرة' },
];

export function ProtocolReportPhase({
  draft,
  diagnosis,
  history,
  lastSavedRecordId = null,
  savedToast,
  updateDraft,
  onSaveToHistory,
  onStartFresh,
  onStartQuickRecheck,
  onWipeAll,
  onDiscussInChat,
  onClose,
  onTapFeedback,
}: ProtocolReportPhaseProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState<boolean>(false);
  const [saveHint, setSaveHint] = useState<boolean>(false);
  const [discreetPrint, setDiscreetPrint] = useState<boolean>(false);
  const [cardFields, setCardFields] = useState<{
    title: boolean;
    status: boolean;
    fantasy: boolean;
    anchor: boolean;
    condition: boolean;
  }>({
    title: true,
    status: true,
    fantasy: false,
    anchor: true,
    condition: true,
  });

  const hasBefore = draft.tensionBefore !== null;
  const hasAfter = draft.tensionAfter !== null;
  const tensionDelta =
    hasBefore && hasAfter ? (draft.tensionBefore as number) - (draft.tensionAfter as number) : null;

  const dismissedVoices = diagnosis.voiceItems.filter(
    (v) => draft.voiceSorted[v.id] === 'others_dismissed'
  );

  const partnerSafeCardText = useMemo(() => {
    const realLabels = INTEREST_SPECTRUM_OPTIONS.filter(
      (o) => draft.interestChoices[o.id] === 'real'
    ).map((o) => o.label);
    const fantasyLabels = INTEREST_SPECTRUM_OPTIONS.filter(
      (o) => draft.interestChoices[o.id] === 'fantasy'
    ).map((o) => o.label);

    const statusLine =
      draft.consentDecision === 'not_now' || draft.pickedNoneAll
        ? 'قراري الحالي: هذا المسار خارج رغبتي حالياً وأفضّل التركيز على ما يريحنا معاً.'
        : realLabels.length > 0
          ? `خطوات أشعر بالراحة لتجربتها: ${realLabels.join(' · ')}.`
          : 'أفضّل البقاء في مساحة الحوار والدفء البطيء حالياً.';

    const lines: string[] = [];
    if (cardFields.status) {
      lines.push(`• ${statusLine}`);
    }
    if (cardFields.fantasy && fantasyLabels.length > 0 && !draft.pickedNoneAll) {
      lines.push(`• مساحة الخيال/الكلام فقط (دون تطبيق حالياً): ${fantasyLabels.join(' · ')}.`);
    }

    const hasCustomAnchor =
      draft.anchorRepsDone > 0 ||
      (draft.anchorWord.trim().length > 0 && draft.anchorWord.trim() !== 'أمان');
    const anchorLine = hasCustomAnchor
      ? `كلمتي المفتاحية للهدوء/التوقّف: «${draft.anchorWord.trim()}».`
      : 'كلمة مقترحة للاتفاق عليها (لم أخصّصها بعد): «أمان».';
    if (cardFields.anchor) {
      lines.push(`• ${anchorLine}`);
    }

    const conditionLine = draft.safetyCondition.trim()
      ? `شرطي الشخصي للراحة: ${draft.safetyCondition.trim()}.`
      : 'شرطي الشخصي: لم أحدّده بعد (مقترح افتراضي للنقاش: البطء الكامل والتوقّف الفوري عند أي انزعاج).';
    if (cardFields.condition) {
      lines.push(`• ${conditionLine}`);
    }

    if (lines.length === 0) return '';
    const header = cardFields.title
      ? 'ملخّص حدودي من «الباب المغلق»:'
      : 'ملخّص حدود وتفضيلات للحوار:';
    return `${header}\n${lines.join('\n')}`;
  }, [
    cardFields,
    draft.interestChoices,
    draft.pickedNoneAll,
    draft.consentDecision,
    draft.safetyCondition,
    draft.anchorWord,
    draft.anchorRepsDone,
  ]);

  const handleCopy = async (key: string, text: string) => {
    onTapFeedback?.();
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Ignore
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1800);
  };

  const activeOpener = diagnosis.partnerOpeners[draft.selectedOpenerTone];

  return (
    <div className="flex flex-col gap-4">
      <div className="hidden print:block pb-2 border-b border-[#D8C2CC] text-center">
        <p className="text-[11px] font-bold text-[#5E364A]">
          {discreetPrint ? 'ملخّص جلسة تأمّل وحدود شخصية' : 'ليالي الورد · ملحق «الباب المغلق»'}
        </p>
      </div>

      <article className="ad-cut-card ad-surface-porcelain border border-[#E2B0C3] p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-extrabold text-[#8E184B]">
            {draft.quickRecheck ? 'إعادة قياس سريعة · قبل ⟷ بعد' : 'خريطتكِ الختامية · قبل ⟷ بعد'}
          </span>
          <span className="font-bold text-[#5E364A]">
            {draft.consentDecision === 'train'
              ? 'مسار التدريب الحيّ'
              : draft.consentDecision === 'not_now'
                ? 'حدود محفوظة'
                : 'قراءة ومعرفة'}
          </span>
        </div>

        <div>
          <h3 className="font-display-ar text-[22px] font-extrabold text-[#360D21] leading-tight">
            {diagnosis.profileTitle}
          </h3>
          <p className="text-[12px] font-bold text-[#6E4457] mt-0.5">{diagnosis.profileTagline}</p>
        </div>

        {/* 2×2 Dual Control Matrix */}
        <div className="ad-cut-tile bg-white border border-[#EBCAD6] p-3">
          <DualControlMatrixChart
            excitement={diagnosis.excitementScore}
            brake={diagnosis.brakeScore}
          />
        </div>

        {/* 4-State Separation Snapshot */}
        <div className="pt-2 border-t border-[#EED3DF] flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2 text-[11px]">
            <span className="font-extrabold text-[#360D21]">خريطتكِ الوصفية (بلا تصنيف اختزالي)</span>
            <span className="font-bold text-[#6E4457]">٤ مؤشرات مستقلة</span>
          </div>
          <QuadStateCompassSvg items={diagnosis.quadProfile} />
          <QuadStateBars items={diagnosis.quadProfile} />
          {diagnosis.cannotAssume[0] && (
            <p className="text-[11px] font-bold text-[#6E4457] leading-relaxed">
              ملاحظة دقة: {diagnosis.cannotAssume[0]}
            </p>
          )}
          {diagnosis.undecidedList.length > 0 && (
            <p className="text-[10.5px] font-bold text-[#6E4457] leading-relaxed pt-1 border-t border-[#F4E2EA]">
              مساحات مؤجّلة ({toArabicDigits(diagnosis.undecidedList.length)}):{' '}
              {diagnosis.undecidedList.map((u) => u.stepLabel).join(' · ')}
            </p>
          )}
        </div>

        <ProtocolTransparencyPanel
          overallCompletenessPct={diagnosis.overallCompletenessPct}
          dimensions={diagnosis.dimensionCompleteness}
          explanations={diagnosis.whyThisResult}
        />

        {/* Honest Post-Tension Check (null until picked!) */}
        <div className="ad-cut-tile bg-white border border-[#E5BCCB] p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-extrabold text-[#360D21]">
              قيّمي نسبة الشدّ الجسدي الآن بعد الجلسة:
            </span>
            <span className="font-display-ar text-[19px] font-extrabold text-[#8E184B] tabular-nums-ar">
              {hasAfter ? `${toArabicDigits(draft.tensionAfter as number)} / ١٠` : 'اختاري'}
            </span>
          </div>
          <TactileScoreDial
            min={0}
            max={10}
            value={draft.tensionAfter}
            touched={hasAfter}
            accent="plum"
            lowLabel="مرتاحة تماماً"
            midLabel="شدّ متوسط"
            highLabel="شدّ عالٍ"
            ariaLabel="نسبة الشد بعد الجلسة"
            onChange={(val) => {
              setSaveHint(false);
              updateDraft((p) => ({ ...p, tensionAfter: val }));
            }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="ad-cut-tile bg-[#F9F0F4] border border-[#E3C6D1] p-2.5">
            <span className="text-[10.5px] font-bold text-[#5E364A] block">الشدّ قبل</span>
            <span className="font-display-ar text-[23px] font-extrabold text-[#6E4457] tabular-nums-ar">
              {hasBefore ? toArabicDigits(draft.tensionBefore as number) : '—'}
            </span>
          </div>
          <div className="ad-cut-tile bg-[#FFF0F5] border border-[#C2185B] p-2.5">
            <span className="text-[10.5px] font-extrabold text-[#C2185B] block">الفرق الحقيقي</span>
            <span className="font-display-ar text-[21px] font-extrabold text-[#C2185B] tabular-nums-ar">
              {tensionDelta === null
                ? 'قيّمي'
                : tensionDelta > 0
                  ? `-${toArabicDigits(tensionDelta)}`
                  : tensionDelta < 0
                    ? `+${toArabicDigits(Math.abs(tensionDelta))}`
                    : '٠'}
            </span>
          </div>
          <div className="ad-cut-tile bg-white border border-[#D8A5B8] p-2.5">
            <span className="text-[10.5px] font-bold text-[#5E364A] block">الشدّ بعد</span>
            <span className="font-display-ar text-[23px] font-extrabold text-[#360D21] tabular-nums-ar">
              {hasAfter ? toArabicDigits(draft.tensionAfter as number) : '—'}
            </span>
          </div>
        </div>

        {/* Dual Body Map Comparison */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E6C5D1]/70 text-center">
          <div className="ad-cut-tile bg-white/80 border border-[#EBCAD6] p-2.5 flex flex-col justify-between">
            <span className="text-[11px] font-extrabold text-[#5E364A] block mb-1">
              الجسم قبل ({toArabicDigits(draft.bodyZonesBefore.length)})
            </span>
            <InteractiveBodyMap selected={draft.bodyZonesBefore} compact readOnly />
          </div>
          <div className="ad-cut-tile bg-white border border-[#D8A5B8] p-2.5 flex flex-col justify-between">
            <span className="text-[11px] font-extrabold text-[#8E184B] block mb-1">
              الجسم الآن ({toArabicDigits(draft.bodyZonesAfter.length)})
            </span>
            <InteractiveBodyMap
              selected={draft.bodyZonesAfter}
              compact
              onToggle={(key) => {
                onTapFeedback?.();
                updateDraft((p) => ({
                  ...p,
                  bodyZonesAfterTouched: true,
                  bodyZonesAfter: p.bodyZonesAfter.includes(key)
                    ? p.bodyZonesAfter.filter((k) => k !== key)
                    : [...p.bodyZonesAfter, key],
                }));
              }}
            />
          </div>
        </div>

        {/* Dismissed Voices vs Personal Rule */}
        {(dismissedVoices.length > 0 || draft.reframedRule.trim()) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {dismissedVoices.length > 0 && (
              <div className="ad-cut-tile bg-[#F8F1F4] border border-[#DEC4CE] p-3 flex flex-col gap-1">
                <span className="text-[10.5px] font-extrabold text-[#5E364A]">
                  أصوات أزحتِها ({toArabicDigits(dismissedVoices.length)}):
                </span>
                {dismissedVoices.map((v) => (
                  <p key={v.id} className="text-[11.5px] font-bold text-[#6E4457] line-through">
                    «{v.text}»
                  </p>
                ))}
              </div>
            )}
            {draft.reframedRule.trim() && (
              <div className="ad-cut-tile bg-[#FFF1F6] border border-[#C2185B]/60 p-3">
                <span className="text-[10.5px] font-extrabold text-[#C2185B] block">
                  قاعدتكِ الشخصية:
                </span>
                <p className="text-[12.5px] font-extrabold text-[#360D21] mt-0.5 leading-relaxed">
                  «{draft.reframedRule.trim()}»
                </p>
              </div>
            )}
          </div>
        )}

        {draft.consentDecision === 'train' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center text-[11px]">
            <div className="ad-cut-tile bg-white border border-[#EBCAD6] p-2">
              <span className="text-[#5E364A] font-bold block">التخيّل الآمن</span>
              <span className="font-extrabold text-[#360D21] tabular-nums-ar">
                {toArabicDigits(draft.highestSafeImageryLevel)}/٥
              </span>
            </div>
            <div className="ad-cut-tile bg-white border border-[#EBCAD6] p-2">
              <span className="text-[#5E364A] font-bold block">المرساة</span>
              <span className="font-extrabold text-[#C2185B]">«{draft.anchorWord.trim() || '—'}»</span>
            </div>
            <div className="ad-cut-tile bg-white border border-[#EBCAD6] p-2">
              <span className="text-[#5E364A] font-bold block">استرخاء الحوض</span>
              <span className="font-extrabold text-[#360D21] tabular-nums-ar">
                {toArabicDigits(draft.releaseRepsDone)} جولات
              </span>
            </div>
            <div className="ad-cut-tile bg-white border border-[#EBCAD6] p-2">
              <span className="text-[#5E364A] font-bold block">المحاكي</span>
              <span className="font-extrabold text-[#360D21] tabular-nums-ar">
                {toArabicDigits(draft.reflexScore)}/{toArabicDigits(REFLEX_DRILL_SCENARIOS.length)}
              </span>
            </div>
          </div>
        )}
      </article>

      {/* Actionable 15-Minute First-Step Micro-Plan */}
      <article className="ad-cut-card bg-white border border-[#E2B0C3] p-4 flex flex-col gap-3">
        <span className="text-[12px] font-extrabold text-[#8E184B] inline-flex items-center gap-1.5">
          <Clock className="w-4 h-4" />
          خطة الخطوة الأولى المخصّصة لكِ (١٥ دقيقة)
        </span>
        <div className="flex flex-col gap-2">
          {diagnosis.firstNightPlan.map((step, i) => (
            <div key={i} className="ad-cut-tile bg-[#FFF8FB] border border-[#EBCAD6] p-3 flex flex-col gap-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-extrabold text-[#360D21]">{step.title}</span>
                <span className="text-[10.5px] font-extrabold text-[#C2185B] shrink-0">{step.minute}</span>
              </div>
              <p className="text-[11.5px] font-bold text-[#481B31] leading-[1.75]">{step.detail}</p>
            </div>
          ))}
        </div>
      </article>

      {/* 3 Tone-Switchable Partner Conversation Openers */}
      <article className="ad-cut-card bg-white border border-[#DFB3C4] p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-extrabold text-[#8E184B]">
            كيف تفتحين الحديث مع زوجكِ؟ (٣ نبرات)
          </span>
          <div className="flex gap-1">
            {TONE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => updateDraft((p) => ({ ...p, selectedOpenerTone: t.id }))}
                className={`min-h-[28px] px-2 rounded-[6px] border text-[10.5px] font-extrabold cursor-pointer ${
                  draft.selectedOpenerTone === t.id
                    ? 'bg-[#8E184B] text-white border-[#8E184B]'
                    : 'bg-[#FFF8FB] text-[#5E364A] border-[#E5BCCB]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <p className="text-[12.5px] font-bold text-[#360D21] leading-[1.88] bg-[#FFF8FB] border border-[#EBCAD6] ad-cut-tile p-3">
          «{activeOpener}»
        </p>
        <button
          type="button"
          onClick={() => handleCopy('opener', activeOpener)}
          className="min-h-[40px] px-3 ad-cut-tile border border-[#D8A5B8] bg-white text-[12px] font-extrabold text-[#360D21] inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {copiedKey === 'opener' ? <Check className="w-4 h-4 text-[#8E184B]" /> : <Copy className="w-4 h-4" />}
          {copiedKey === 'opener' ? 'تم نسخ العبارة' : 'نسخ العبارة'}
        </button>
      </article>

      {/* Interactive Line-by-Line Partner Boundary Card Builder */}
      <article className="ad-cut-card bg-white border border-[#DFB3C4] p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-extrabold text-[#8E184B] inline-flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4" />
            منشئ بطاقة الحدود للزوج (اختياري)
          </span>
          <span className="text-[10px] font-bold text-[#5E364A]">اختاري ما يُشارك سطراً بسطر</span>
        </div>

        <div className="flex flex-wrap gap-1.5 proto-no-print">
          {(
            [
              { key: 'status', label: 'الموقف الحالي' },
              { key: 'fantasy', label: 'مساحة الخيال فقط' },
              { key: 'anchor', label: 'كلمة التوقّف' },
              { key: 'condition', label: 'شرط الراحة' },
              { key: 'title', label: 'إظهار اسم الملحق' },
            ] as const
          ).map((item) => {
            const on = cardFields[item.key];
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setCardFields((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                }
                className={`min-h-[30px] px-2.5 text-[10.5px] font-extrabold border ad-cut-tile cursor-pointer transition-colors ${
                  on
                    ? 'bg-[#8E184B] text-white border-[#8E184B]'
                    : 'bg-[#FFF8FB] text-[#5E364A] border-[#E5BCCB]'
                }`}
              >
                {on ? '✓ ' : '+ '}
                {item.label}
              </button>
            );
          })}
        </div>

        <p className="text-[12px] font-bold text-[#360D21] leading-[1.85] whitespace-pre-line bg-[#FFF8FB] border border-[#EBCAD6] ad-cut-tile p-3">
          {partnerSafeCardText || 'اختاري سطراً واحداً على الأقل بالأعلى لمعاينة البطاقة.'}
        </p>
        <div className="flex flex-wrap gap-2 proto-no-print">
          <button
            type="button"
            disabled={!partnerSafeCardText}
            onClick={() => handleCopy('partner-card', partnerSafeCardText)}
            className="min-h-[44px] flex-1 px-3 ad-cut-tile border border-[#D8A5B8] bg-white text-[12px] font-extrabold text-[#360D21] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
          >
            {copiedKey === 'partner-card' ? <Check className="w-4 h-4 text-[#8E184B]" /> : <Copy className="w-4 h-4" />}
            {copiedKey === 'partner-card' ? 'تم النسخ' : 'نسخ البطاقة'}
          </button>
          {onDiscussInChat && (
            <button
              type="button"
              disabled={!partnerSafeCardText}
              onClick={() => {
                onTapFeedback?.();
                onDiscussInChat(partnerSafeCardText);
                onClose();
              }}
              className="min-h-[44px] flex-1 px-3 ad-cut-tile bg-[#8E184B] text-white text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
            >
              <MessageCircleHeart className="w-4 h-4" />
              مشاركة للنقاش
            </button>
          )}
        </div>
      </article>

      {/* Optional Session Context Tag before saving */}
      <div className="ad-cut-tile bg-white border border-[#E8C5D2] p-3 flex flex-col gap-1.5 proto-no-print">
        <span className="text-[11px] font-extrabold text-[#360D21]">
          سياق هذه الجلسة (اختياري — يساعدكِ عند قراءة الخط الزمني لاحقاً):
        </span>
        <div className="flex flex-wrap gap-1.5">
          {SESSION_CONTEXT_TAGS.map((tag) => {
            const active = draft.sessionContext === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  updateDraft((p) => ({
                    ...p,
                    sessionContext: p.sessionContext === tag ? undefined : tag,
                  }));
                }}
                className={`min-h-[28px] px-2.5 text-[10.5px] font-bold border ad-cut-tile cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#C2185B] text-white border-[#C2185B]'
                    : 'bg-[#FFF8FB] text-[#5E364A] border-[#E5BCCB]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {saveHint && (
        <p className="text-[11.5px] font-extrabold text-[#C2185B] bg-[#FFF0F5] border border-[#DFAAC0] ad-cut-tile px-3 py-2 text-center proto-no-print">
          اختاري درجة الشدّ «بعد الجلسة» بالأعلى أولاً لحفظ مقارنة حقيقية.
        </p>
      )}

      <div className="flex flex-wrap gap-2 proto-no-print">
        <button
          type="button"
          onClick={() => {
            if (!hasAfter) {
              setSaveHint(true);
              return;
            }
            onSaveToHistory();
          }}
          className="min-h-[46px] flex-1 px-3 ad-cut-tile bg-[#C2185B] text-white text-[12.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          {savedToast ? 'تم الحفظ في السجل ✓' : 'حفظ الخريطة للمقارنة لاحقاً'}
        </button>
        {onStartQuickRecheck && (
          <button
            type="button"
            onClick={onStartQuickRecheck}
            title="إعادة قياس سريعة لأهم ٥ خطوات (٣ دقائق)"
            className="min-h-[46px] px-3 ad-cut-tile border border-[#DFAAC0] bg-[#FFF0F5] text-[12px] font-extrabold text-[#8E184B] inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            إعادة سريعة
          </button>
        )}
        <button
          type="button"
          onClick={onStartFresh}
          className="min-h-[46px] px-3 ad-cut-tile border border-[#D8A5B8] bg-white text-[12px] font-extrabold text-[#360D21] inline-flex items-center justify-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          جولة جديدة
        </button>
      </div>

      {/* Printable Report / PDF bar with discreet title option */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#FFF8FB] border border-[#E8C5D2] ad-cut-tile text-[11px] proto-no-print">
        <label className="inline-flex items-center gap-1.5 font-bold text-[#5E364A] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={discreetPrint}
            onChange={(e) => setDiscreetPrint(e.target.checked)}
            className="accent-[#8E184B]"
          />
          <span>إخفاء الاسم المباشر عند الطباعة</span>
        </label>
        <button
          type="button"
          onClick={() => {
            onTapFeedback?.();
            window.print();
          }}
          className="min-h-[34px] px-3 bg-white border border-[#D8A5B8] text-[#360D21] font-extrabold ad-cut-tile inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5 text-[#8E184B]" />
          <span>طباعة / حفظ PDF</span>
        </button>
      </div>

      {history.length > 0 && (() => {
        const prev = history.find((rec) => rec.id !== lastSavedRecordId) ?? null;
        const curCuriosity = diagnosis.quadProfile.find((q) => q.key === 'curiosity')?.score ?? null;
        const curDesire = diagnosis.quadProfile.find((q) => q.key === 'desire')?.score ?? null;
        const curReadiness = diagnosis.quadProfile.find((q) => q.key === 'readiness')?.score ?? null;
        const rows: { label: string; before: string; now: string }[] = prev
          ? [
              {
                label: 'المعرفة الفعلية',
                before: typeof prev.knowledgeFactPct === 'number' ? `${toArabicDigits(prev.knowledgeFactPct)}٪` : '—',
                now: diagnosis.knowledgeGap.factPct !== null ? `${toArabicDigits(diagnosis.knowledgeGap.factPct)}٪` : '—',
              },
              {
                label: 'الفضول',
                before: typeof prev.curiosity === 'number' ? `${toArabicDigits(prev.curiosity)}/١٠` : '—',
                now: curCuriosity !== null ? `${toArabicDigits(curCuriosity)}/١٠` : '—',
              },
              {
                label: 'أثر الموروث',
                before: typeof prev.heritageImpact === 'number' ? `${toArabicDigits(prev.heritageImpact)}/١٠` : '—',
                now: `${toArabicDigits(diagnosis.heritageImpactScore10)}/١٠`,
              },
              {
                label: 'الرغبة',
                before: typeof prev.desire === 'number' ? `${toArabicDigits(prev.desire)}/١٠` : '—',
                now: curDesire !== null ? `${toArabicDigits(curDesire)}/١٠` : '—',
              },
              {
                label: 'الاستعداد',
                before: typeof prev.readiness === 'number' ? `${toArabicDigits(prev.readiness)}/١٠` : '—',
                now: curReadiness !== null ? `${toArabicDigits(curReadiness)}/١٠` : '—',
              },
            ]
          : [];

        return (
          <article className="ad-cut-card bg-white/95 border border-[#E2B0C3] p-4 flex flex-col gap-3">
            {prev && (
              <>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[12px] font-extrabold text-[#8E184B]">
                    خريطة التطوّر الانتقائية (مقارنة بآخر جلسة سابقة)
                  </span>
                  <span className="text-[10.5px] font-bold text-[#6E4457]">
                    ارتفاع المعرفة مع ثبات الرغبة نتيجة ناجحة تماماً — التغيّر في الرغبة ليس شرطاً للتقدّم.
                  </span>
                </div>

                <div className="divide-y divide-[#F2DCE6] text-[11.5px]">
                  {rows.map((r) => (
                    <div key={r.label} className="flex items-center justify-between py-1.5 gap-2">
                      <span className="font-extrabold text-[#360D21]">{r.label}</span>
                      <span className="font-bold text-[#5E364A] tabular-nums-ar">
                        {r.before} ← <strong className="text-[#8E184B]">{r.now}</strong>
                      </span>
                    </div>
                  ))}
                </div>

                {/* Explanatory Delta Question: Why did answers change? */}
                <div className="pt-2 border-t border-[#EED3DF] flex flex-col gap-1.5">
                  <span className="text-[11px] font-extrabold text-[#360D21]">
                    ما سبب تغيّر إجاباتكِ (أو ثباتها) عن الجلسة السابقة؟
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {CHANGE_ATTRIBUTION_OPTIONS.map((opt) => {
                      const active = draft.changeAttribution === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            onTapFeedback?.();
                            updateDraft((p) => ({ ...p, changeAttribution: opt.id }));
                          }}
                          className={`min-h-[32px] px-2.5 rounded-[6px] border text-[10.5px] font-extrabold cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#8E184B] text-white border-[#8E184B]'
                              : 'bg-[#FFF8FB] text-[#481B31] border-[#E5BCCB]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Multi-Session Longitudinal SVG Timeline */}
            <ProtocolHistoryTimeline history={history} />

            {/* Previous Sessions Log */}
            <div className="pt-2 border-t border-[#EED3DF] flex flex-col gap-1">
              <span className="text-[11px] font-extrabold text-[#5E364A]">
                سجل جلساتكِ السابقة ({toArabicDigits(history.length)}):
              </span>
              {history.slice(0, 6).map((rec) => (
                <div key={rec.id} className="flex items-center justify-between gap-2 text-[11px] py-1 border-t border-[#F6E6ED]">
                  <div className="min-w-0">
                    <span className="font-extrabold text-[#360D21] truncate block">{rec.profileTitle}</span>
                    {(rec.sessionContext || rec.changeAttribution) && (
                      <span className="text-[10px] font-bold text-[#6E4457] block truncate">
                        {[
                          rec.sessionContext ? `السياق: ${rec.sessionContext}` : null,
                          rec.changeAttribution ? `السبب: ${CHANGE_ATTRIBUTION_LABELS[rec.changeAttribution]}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-[#8E184B] shrink-0 tabular-nums-ar">
                    الشدّ: {toArabicDigits(rec.tensionBefore)} ← {toArabicDigits(rec.tensionAfter)}
                  </span>
                </div>
              ))}
            </div>
          </article>
        );
      })()}

      {!confirmWipe ? (
        <button
          type="button"
          onClick={() => setConfirmWipe(true)}
          className="min-h-[42px] text-[11.5px] font-extrabold text-[#8E184B] inline-flex items-center justify-center gap-1.5 cursor-pointer self-center proto-no-print"
        >
          <Trash2 className="w-3.5 h-3.5" />
          مسح كل كتاباتي وسجل الجلسات نهائياً
        </button>
      ) : (
        <div className="ad-cut-tile bg-[#FFF0F3] border border-[#C2185B] p-3 flex items-center justify-between gap-2 text-[11.5px] proto-no-print">
          <span className="font-extrabold text-[#360D21]">تأكيد المسح النهائي؟</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setConfirmWipe(false);
                onWipeAll();
              }}
              className="min-h-[36px] px-3 ad-cut-tile bg-[#C2185B] text-white font-extrabold cursor-pointer"
            >
              نعم، امسح
            </button>
            <button
              type="button"
              onClick={() => setConfirmWipe(false)}
              className="min-h-[36px] px-3 ad-cut-tile bg-white border border-[#D8A5B8] font-extrabold cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
