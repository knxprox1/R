import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Compass,
  Copy,
  MessageCircleHeart,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  computeEroticProfile,
  EROTIC_PROFILE_QUESTIONS,
  FANTASY_DECODER_MOTIFS,
  FOUR_GOLDEN_DISTINCTIONS,
  readPsycheAtlasState,
  savePsycheAtlasState,
  type PsycheAtlasStoredState,
} from '../../data/magazinePsycheAtlas';
import type { ChatDiscussInput } from '../../data/types';
import { renderInlineEditorialMarks } from './MagazinePageWidgets';

type AtlasSubMode = 'profile' | 'decoder' | 'distinctions';
type BridgeChoice = 'imaginationOnly' | 'softBorrow' | 'playfulConsensual';

interface MagazinePsycheAtlasProps {
  role: 'wife' | 'husband' | null | undefined;
  onOpenIssue?: (issueId: string) => void;
  onOpenDossier?: (dossierId: string) => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
}

const SUB_MODE_TABS: readonly {
  id: AtlasSubMode;
  label: string;
  hint: string;
}[] = [
  { id: 'profile', label: 'البصمة الإيروتيكية', hint: 'مرآة من ٥ أبعاد' },
  { id: 'decoder', label: 'مفكّك الخيال', hint: '٨ أنماط نفسية' },
  { id: 'distinctions', label: 'الفواصل الأربعة', hint: 'دقة بلا ذنب' },
];

const BRIDGE_LABELS: Readonly<Record<BridgeChoice, { title: string; badge: string }>> = {
  imaginationOnly: { title: 'يبقى في خيالي فقط', badge: 'مساحة ذهنية حرة' },
  softBorrow: { title: 'استعارة الشعور بهدوء', badge: 'لمسة ناعمة الليلة' },
  playfulConsensual: { title: 'تجربة لعبية متراضية', badge: 'باتفاق وحدود واضحة' },
};

export function MagazinePsycheAtlas({
  role,
  onOpenIssue,
  onOpenDossier,
  onDiscussInChat,
  onTapFeedback,
}: MagazinePsycheAtlasProps) {
  const isHusband = role === 'husband';
  const [subMode, setSubMode] = useState<AtlasSubMode>('profile');
  const [atlasState, setAtlasState] = useState<PsycheAtlasStoredState>(() => readPsycheAtlasState());
  const [questionIdx, setQuestionIdx] = useState<number>(() => {
    const firstUnanswered = EROTIC_PROFILE_QUESTIONS.findIndex(
      (q) => !readPsycheAtlasState().answers[q.id]
    );
    return firstUnanswered === -1 ? 0 : firstUnanswered;
  });
  const [showProfileResult, setShowProfileResult] = useState<boolean>(
    () => Object.keys(readPsycheAtlasState().answers).length >= EROTIC_PROFILE_QUESTIONS.length
  );
  const [selectedMotifId, setSelectedMotifId] = useState<string>(FANTASY_DECODER_MOTIFS[0].id);
  const [activeDistinctionId, setActiveDistinctionId] = useState<string>(
    FOUR_GOLDEN_DISTINCTIONS[0].id
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const updateAtlas = (updater: (prev: PsycheAtlasStoredState) => PsycheAtlasStoredState) => {
    setAtlasState((prev) => {
      const next = updater(prev);
      savePsycheAtlasState(next);
      return next;
    });
  };

  const profile = useMemo(() => computeEroticProfile(atlasState.answers), [atlasState.answers]);
  const currentQuestion = EROTIC_PROFILE_QUESTIONS[questionIdx] ?? EROTIC_PROFILE_QUESTIONS[0];
  const activeMotif =
    FANTASY_DECODER_MOTIFS.find((m) => m.id === selectedMotifId) ?? FANTASY_DECODER_MOTIFS[0];
  const activeBridge: BridgeChoice =
    atlasState.savedBridgeChoices[activeMotif.id] ?? 'imaginationOnly';
  const activeDistinction =
    FOUR_GOLDEN_DISTINCTIONS.find((d) => d.id === activeDistinctionId) ??
    FOUR_GOLDEN_DISTINCTIONS[0];

  const handleCopy = async (key: string, text: string) => {
    onTapFeedback?.();
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Ignore clipboard permission failures in embedded preview
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1800);
  };

  const handlePickOption = (questionId: string, optionId: string) => {
    onTapFeedback?.();
    const nextAnswers = { ...atlasState.answers, [questionId]: optionId };
    updateAtlas((prev) => ({ ...prev, answers: nextAnswers }));

    if (questionIdx < EROTIC_PROFILE_QUESTIONS.length - 1) {
      setQuestionIdx((idx) => idx + 1);
    } else {
      setShowProfileResult(true);
    }
  };

  const handleResetProfile = () => {
    onTapFeedback?.();
    updateAtlas((prev) => ({ ...prev, answers: {} }));
    setQuestionIdx(0);
    setShowProfileResult(false);
  };

  const handleSelectMotif = (motifId: string) => {
    onTapFeedback?.();
    setSelectedMotifId(motifId);
    if (!atlasState.exploredMotifIds.includes(motifId)) {
      updateAtlas((prev) => ({
        ...prev,
        exploredMotifIds: [...prev.exploredMotifIds, motifId],
      }));
    }
  };

  const handlePickBridge = (motifId: string, choice: BridgeChoice) => {
    onTapFeedback?.();
    updateAtlas((prev) => ({
      ...prev,
      savedBridgeChoices: { ...prev.savedBridgeChoices, [motifId]: choice },
      exploredMotifIds: prev.exploredMotifIds.includes(motifId)
        ? prev.exploredMotifIds
        : [...prev.exploredMotifIds, motifId],
    }));
  };

  const handleToggleDistinction = (id: string) => {
    onTapFeedback?.();
    setActiveDistinctionId(id);
    if (!atlasState.acknowledgedDistinctionIds.includes(id)) {
      updateAtlas((prev) => ({
        ...prev,
        acknowledgedDistinctionIds: [...prev.acknowledgedDistinctionIds, id],
      }));
    }
  };

  return (
    <section
      aria-labelledby="lab-psyche-heading"
      className="flex flex-col gap-3.5 text-right"
      dir="rtl"
    >
      {/* Editorial Intro Header */}
      <article className="ad-cut-card ad-surface-porcelain border border-[#EBCAD6] p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold tracking-[0.06em] ad-contrast-ink-warm inline-flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            أطلس النفس والخيال · عدسة علمية خاصة
          </span>
          <span className="text-[11px] font-bold ad-contrast-ink-secondary">
            محفوظ محلياً فقط
          </span>
        </div>

        <h3
          id="lab-psyche-heading"
          className="font-display-ar text-[17px] sm:text-[18px] font-extrabold ad-contrast-ink-primary leading-[1.35] [text-wrap:balance]"
        >
          مرآة البصمة الإيروتيكية ومفكّك شفرة الخيال
        </h3>

        <p className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.88] [text-wrap:pretty]">
          {isHusband
            ? 'لا توجد امرأة واحدة تشبه الأخرى؛ هنا تقرأ خريطة الإثارة متعددة الأبعاد، وتفهم المحرّك النفسي خلف الخيال دون خلطه بالطلب الحرفي أو الضغط.'
            : 'ليست كل امرأة تحتاج إلى التحوّل نفسه. هذا المختبر ليس اختباراً يُقيّمكِ ولا قالباً يحصركِ — بل مرآةٌ هادئة وجريئة تساعدكِ على قراءة بصمتكِ الخاصة وفهم خيالاتكِ بلا ذنب.'}
        </p>

        {/* Sub-mode Hairline Switcher */}
        <div
          role="tablist"
          aria-label="أقسام مرآة النفس والخيال"
          className="grid grid-cols-3 gap-1.5 pt-1 border-t border-[#E6C5D1]/65"
        >
          {SUB_MODE_TABS.map((tab) => {
            const active = subMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onTapFeedback?.();
                  setSubMode(tab.id);
                }}
                className={`min-h-[48px] px-2 py-2 ad-cut-tile border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  active
                    ? 'bg-[#8E184B] text-white border-[#8E184B]'
                    : 'bg-[#FFF9FB] border-[#E8C5D2] ad-contrast-ink-primary hover:border-[#C2185B]/60'
                }`}
              >
                <span className="text-[11.5px] font-extrabold leading-tight">{tab.label}</span>
                <span
                  className={`text-[10.5px] font-bold leading-tight ${
                    active ? 'text-white/85' : 'ad-contrast-ink-secondary'
                  }`}
                >
                  {tab.hint}
                </span>
              </button>
            );
          })}
        </div>
      </article>

      {/* SUB-MODE 1: Multi-Axis Erotic Profile */}
      {subMode === 'profile' && (
        <div className="flex flex-col gap-3">
          {!showProfileResult ? (
            <article className="ad-cut-card ad-surface-porcelain border border-[#EBCAD6] p-4 flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                  سؤال {questionIdx + 1} من {EROTIC_PROFILE_QUESTIONS.length}
                </span>
                {profile.answeredCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      setShowProfileResult(true);
                    }}
                    className="min-h-[36px] px-2.5 text-[11.5px] font-extrabold ad-contrast-ink-warm underline underline-offset-4 cursor-pointer"
                  >
                    عرض القراءة الأولية ({profile.answeredCount}/{profile.totalQuestions})
                  </button>
                )}
              </div>

              {/* Progress Hairline Bar */}
              <div className="h-1.5 w-full bg-[#F5DDE6] overflow-hidden rounded-full">
                <div
                  className="h-full bg-[#A61C52] transition-all duration-300"
                  style={{
                    width: `${Math.max(
                      12,
                      Math.round(((questionIdx + 1) / EROTIC_PROFILE_QUESTIONS.length) * 100)
                    )}%`,
                  }}
                />
              </div>

              <div className="flex flex-col gap-1">
                <h4 className="font-display-ar text-[15.5px] sm:text-[16.5px] font-extrabold ad-contrast-ink-primary leading-[1.42] [text-wrap:balance]">
                  {currentQuestion.prompt}
                </h4>
                <p className="text-[11.5px] font-bold ad-contrast-ink-secondary leading-[1.6]">
                  {currentQuestion.subNote}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                {currentQuestion.options.map((opt) => {
                  const picked = atlasState.answers[currentQuestion.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePickOption(currentQuestion.id, opt.id)}
                      className={`min-h-[48px] w-full px-3.5 py-3 ad-cut-tile border text-right transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        picked
                          ? 'bg-[#FFF0F5] border-[#A61C52] text-[#360D21]'
                          : 'bg-white/85 border-[#EBCAD6] ad-contrast-ink-body hover:border-[#C2185B]/65'
                      }`}
                    >
                      <span className="text-[12.5px] font-bold leading-[1.7] [text-wrap:pretty]">
                        {opt.label}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center ${
                          picked
                            ? 'bg-[#A61C52] border-[#A61C52] text-white'
                            : 'border-[#D7A8B9] bg-transparent'
                        }`}
                      >
                        {picked && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E6C5D1]/60">
                <button
                  type="button"
                  disabled={questionIdx === 0}
                  onClick={() => {
                    onTapFeedback?.();
                    setQuestionIdx((i) => Math.max(0, i - 1));
                  }}
                  className="min-h-[44px] px-3 text-[12px] font-extrabold ad-contrast-ink-primary disabled:opacity-35 cursor-pointer"
                >
                  السابق
                </button>
                <span className="text-[11px] font-bold ad-contrast-ink-secondary">
                  عدسة تأملية — ليست تشخيصاً ثابتاً
                </span>
                <button
                  type="button"
                  disabled={questionIdx >= EROTIC_PROFILE_QUESTIONS.length - 1}
                  onClick={() => {
                    onTapFeedback?.();
                    setQuestionIdx((i) => Math.min(EROTIC_PROFILE_QUESTIONS.length - 1, i + 1));
                  }}
                  className="min-h-[44px] px-3 text-[12px] font-extrabold ad-contrast-ink-warm disabled:opacity-35 cursor-pointer"
                >
                  تخطّي
                </button>
              </div>
            </article>
          ) : (
            <article className="ad-cut-card ad-surface-porcelain border border-[#E5B8C8] p-4 flex flex-col gap-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                    {profile.isBlended
                      ? 'بصمة متوازنة وممتزجة'
                      : 'البُعد الأوضح في خريطتكِ الآن'}
                  </span>
                  <h4 className="font-display-ar text-[18px] sm:text-[19px] font-extrabold ad-contrast-ink-primary leading-tight">
                    {profile.primary.title}
                  </h4>
                  <span className="text-[11.5px] font-bold ad-contrast-ink-secondary">
                    مع حضورٍ واضح لبُعد: {profile.secondary.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleResetProfile}
                  className="min-h-[44px] px-2.5 ad-cut-tile border border-[#E8C5D2] bg-white/80 text-[11px] font-extrabold ad-contrast-ink-primary inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  إعادة
                </button>
              </div>

              <p className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.9] [text-wrap:pretty]">
                {isHusband ? profile.primary.descriptionHusband : profile.primary.descriptionWife}
              </p>

              {/* 5-Axis Horizontal Spectrum */}
              <div className="flex flex-col gap-2 py-2.5 border-y border-[#E6C5D1]/70">
                <span className="text-[11px] font-extrabold ad-contrast-ink-secondary">
                  توزيع الأبعاد الخمسة ({profile.answeredCount}/{profile.totalQuestions} إجابة)
                </span>
                {profile.scores.map(({ archetype, percent }) => (
                  <div key={archetype.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="font-extrabold ad-contrast-ink-primary">
                        {archetype.title}
                      </span>
                      <span className="font-bold ad-contrast-ink-secondary tabular-nums-ar">
                        {percent}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#F5DDE6] overflow-hidden rounded-full">
                      <div
                        className="h-full transition-all duration-500 rounded-full"
                        style={{
                          width: `${percent}%`,
                          backgroundColor: archetype.accentHex,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Tailored Deep Insights */}
              {!isHusband ? (
                <div className="flex flex-col gap-2.5">
                  <div className="ad-cut-tile bg-[#FFF4F8] border border-[#EBC5D3] p-3 flex flex-col gap-1">
                    <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                      شرارتكِ الخفية
                    </span>
                    <p className="text-[12px] font-bold ad-contrast-ink-body leading-[1.82]">
                      {profile.primary.hiddenSparkWife}
                    </p>
                  </div>
                  <div className="ad-cut-tile bg-white/80 border border-[#EBCAD6] p-3 flex flex-col gap-1">
                    <span className="text-[11px] font-extrabold ad-contrast-ink-secondary">
                      الفرامل الصامتة التي تستحق الانتباه
                    </span>
                    <p className="text-[12px] font-bold ad-contrast-ink-body leading-[1.82]">
                      {profile.primary.quietBrakeWife}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="ad-cut-tile bg-white/80 border border-[#EBCAD6] p-3 flex flex-col gap-1">
                      <span className="text-[11px] font-extrabold ad-contrast-ink-primary">
                        خطوة ناعمة للاختبار
                      </span>
                      <p className="text-[11.5px] font-bold ad-contrast-ink-body leading-[1.78]">
                        {profile.primary.gentleExperimentWife}
                      </p>
                    </div>
                    <div className="ad-cut-tile bg-[#FFF2F6] border border-[#E2B0C3] p-3 flex flex-col gap-1">
                      <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                        خطوة أجرأ حين تستعدّين
                      </span>
                      <p className="text-[11.5px] font-bold ad-contrast-ink-body leading-[1.78]">
                        {profile.primary.boldExperimentWife}
                      </p>
                    </div>
                  </div>
                  <blockquote className="border-r-2 border-[#A61C52] pr-3 py-1 text-[12.5px] font-extrabold ad-contrast-ink-primary leading-[1.7]">
                    «{profile.primary.mantraWife}»
                  </blockquote>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <div className="ad-cut-tile bg-white/80 border border-[#EBCAD6] p-3 flex flex-col gap-1">
                    <span className="text-[11px] font-extrabold ad-contrast-ink-secondary">
                      توقّف عن هذا النمط
                    </span>
                    <p className="text-[12px] font-bold ad-contrast-ink-body leading-[1.82]">
                      {profile.primary.husbandStopDoing}
                    </p>
                  </div>
                  <div className="ad-cut-tile bg-[#FFF4F8] border border-[#E2B0C3] p-3 flex flex-col gap-1">
                    <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                      أعلى نقلة أثراً الليلة
                    </span>
                    <p className="text-[12px] font-bold ad-contrast-ink-body leading-[1.82]">
                      {profile.primary.husbandHighLeverageShift}
                    </p>
                  </div>
                </div>
              )}

              {/* Direct Deep Links to Matching Editorial Material */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {onOpenDossier && (
                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      onOpenDossier(profile.primary.recommendedDossierId);
                    }}
                    className="min-h-[44px] flex-1 px-3.5 ad-cut-tile bg-[#8E184B] text-white text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    افتح الملف الأنسب لبصمتكِ
                  </button>
                )}
                {onOpenIssue && (
                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      onOpenIssue(profile.primary.recommendedIssueId);
                    }}
                    className="min-h-[44px] px-3.5 ad-cut-tile border border-[#D8A5B8] bg-white/90 text-[12px] font-extrabold ad-contrast-ink-primary inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    العدد المقترح
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {profile.answeredCount < profile.totalQuestions && (
                <button
                  type="button"
                  onClick={() => {
                    onTapFeedback?.();
                    setShowProfileResult(false);
                  }}
                  className="min-h-[40px] text-[11.5px] font-extrabold ad-contrast-ink-warm underline underline-offset-4 cursor-pointer self-center"
                >
                  استكمال الأسئلة المتبقية لدقة أعلى
                </button>
              )}

              <p className="text-[11px] font-bold ad-contrast-ink-secondary leading-[1.6] border-t border-[#E6C5D1]/60 pt-2">
                ملاحظة علمية: هذه البصمة إطارٌ تأمليٌّ مرن تتغيّر نسبُه بتغيّر المرحلة والطاقة والموسم — وليست تصنيفاً سريرياً جامداً.
              </p>
            </article>
          )}
        </div>
      )}

      {/* SUB-MODE 2: Fantasy Decoder */}
      {subMode === 'decoder' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11.5px] font-extrabold ad-contrast-ink-primary">
              اختاري فكرةً أو صورةً لفكّ شفرتها النفسية:
            </span>
            <span className="text-[11px] font-bold ad-contrast-ink-warm tabular-nums-ar">
              استُكشف {atlasState.exploredMotifIds.length}/{FANTASY_DECODER_MOTIFS.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {FANTASY_DECODER_MOTIFS.map((motif) => {
              const selected = motif.id === activeMotif.id;
              return (
                <button
                  key={motif.id}
                  type="button"
                  onClick={() => handleSelectMotif(motif.id)}
                  className={`min-h-[54px] px-3 py-2.5 ad-cut-tile border text-right transition-all cursor-pointer flex flex-col justify-center gap-0.5 ${
                    selected
                      ? 'bg-[#FFF0F5] border-[#A61C52] ad-contrast-ink-primary'
                      : 'bg-white/85 border-[#EBCAD6] ad-contrast-ink-body hover:border-[#C2185B]/60'
                  }`}
                >
                  <span className="text-[10.5px] font-bold ad-contrast-ink-warm line-clamp-1">
                    {motif.kicker}
                  </span>
                  <span className="text-[12px] font-extrabold leading-[1.35] line-clamp-2">
                    {motif.title}
                  </span>
                </button>
              );
            })}
          </div>

          <article className="ad-cut-card ad-surface-porcelain border border-[#E5B8C8] p-4 flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                {activeMotif.kicker}
              </span>
              <h4 className="font-display-ar text-[17px] font-extrabold ad-contrast-ink-primary leading-[1.35]">
                {activeMotif.title}
              </h4>
            </div>

            <div className="ad-cut-tile bg-white/85 border border-[#EBCAD6] p-3 flex flex-col gap-1">
              <span className="text-[11px] font-extrabold ad-contrast-ink-secondary">
                ١) الحبكة الظاهرة (الديكور)
              </span>
              <p className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.85]">
                {activeMotif.literalPlot}
              </p>
            </div>

            <div className="ad-cut-tile bg-[#FFF3F7] border border-[#E2B0C3] p-3 flex flex-col gap-2">
              <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                ٢) المحرّك النفسي الخفي (الشعور الحقيقي)
              </span>
              <ul className="flex flex-col gap-1">
                {activeMotif.emotionalEngines.map((eng) => (
                  <li
                    key={eng}
                    className="text-[12px] font-extrabold ad-contrast-ink-primary flex items-start gap-1.5"
                  >
                    <span className="text-[#A61C52] mt-0.5">•</span>
                    <span>{eng}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.88] pt-1 border-t border-[#E6C2CF]/70">
                {renderInlineEditorialMarks(activeMotif.deepPsychology)}
              </p>
            </div>

            <div className="border-r-2 border-[#8E184B] pr-3 py-1 flex flex-col gap-0.5">
              <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                ما لا يعنيه هذا الخيال:
              </span>
              <p className="text-[12px] font-bold ad-contrast-ink-primary leading-[1.75]">
                {activeMotif.notWhatItMeans}
              </p>
            </div>

            {/* 3 Calibrated Exploration Bridges */}
            <div className="flex flex-col gap-2 pt-1 border-t border-[#E6C5D1]/70">
              <span className="text-[11.5px] font-extrabold ad-contrast-ink-primary">
                ٣) اختاري مساركِ الحرّ تجاه هذا الخيال:
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['imaginationOnly', 'softBorrow', 'playfulConsensual'] as const).map((choice) => {
                  const active = activeBridge === choice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => handlePickBridge(activeMotif.id, choice)}
                      className={`min-h-[48px] px-2 py-2 ad-cut-tile border text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-0.5 ${
                        active
                          ? 'bg-[#8E184B] text-white border-[#8E184B]'
                          : 'bg-white/85 border-[#EBCAD6] ad-contrast-ink-primary'
                      }`}
                    >
                      <span className="text-[11px] font-extrabold leading-tight">
                        {BRIDGE_LABELS[choice].title}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.85] bg-white/80 border border-[#EBCAD6] ad-cut-tile p-3">
                {activeMotif.bridges[activeBridge]}
              </p>
            </div>

            {/* Opening Whisper & Copy/Chat */}
            <div className="ad-mag-cue-band ad-cut-tile p-3 flex flex-col gap-2">
              <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                {isHusband ? 'كيف تستجيب بنضج وأمان:' : 'عبارة جاهزة لفتح الحديث بلا حرج:'}
              </span>
              <p className="text-[12px] font-bold ad-contrast-ink-primary leading-[1.8]">
                «{isHusband ? activeMotif.husbandResponseCue : activeMotif.wifeWhisperToOpen}»
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `motif-${activeMotif.id}`,
                      isHusband ? activeMotif.husbandResponseCue : activeMotif.wifeWhisperToOpen
                    )
                  }
                  className="min-h-[44px] px-3 ad-cut-tile border border-[#D8A5B8] bg-white text-[11.5px] font-extrabold ad-contrast-ink-primary inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === `motif-${activeMotif.id}` ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#8E184B]" />
                      تم النسخ
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      نسخ العبارة
                    </>
                  )}
                </button>
                {onDiscussInChat && (
                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      onDiscussInChat(
                        isHusband
                          ? `${activeMotif.title}: «${activeMotif.husbandResponseCue}»`
                          : `${activeMotif.title}: «${activeMotif.wifeWhisperToOpen}»`
                      );
                    }}
                    className="min-h-[44px] px-3 ad-cut-tile bg-[#8E184B] text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircleHeart className="w-3.5 h-3.5" />
                    مشاركة للنقاش
                  </button>
                )}
              </div>
            </div>

            <p className="text-[11px] font-extrabold ad-contrast-ink-secondary flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#8E184B] shrink-0" />
              {activeMotif.goldenRule}
            </p>
          </article>
        </div>
      )}

      {/* SUB-MODE 3: Four Golden Distinctions */}
      {subMode === 'distinctions' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            {FOUR_GOLDEN_DISTINCTIONS.map((item) => {
              const active = item.id === activeDistinction.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleToggleDistinction(item.id)}
                  className={`min-h-[54px] px-3 py-2.5 ad-cut-tile border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                    active
                      ? 'bg-[#8E184B] text-white border-[#8E184B]'
                      : 'bg-white/85 border-[#EBCAD6] ad-contrast-ink-primary hover:border-[#C2185B]/60'
                  }`}
                >
                  <span className="text-[12px] font-extrabold leading-snug">
                    {item.leftTerm} ≠ {item.rightTerm}
                  </span>
                </button>
              );
            })}
          </div>

          <article className="ad-cut-card ad-surface-porcelain border border-[#E5B8C8] p-4 flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[11.5px] font-extrabold ad-contrast-ink-warm">
                {activeDistinction.leftTerm} ≠ {activeDistinction.rightTerm}
              </span>
              <h4 className="font-display-ar text-[17px] font-extrabold ad-contrast-ink-primary leading-[1.35]">
                {activeDistinction.headline}
              </h4>
            </div>

            <p className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.9] [text-wrap:pretty]">
              {activeDistinction.scientificClarity}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="ad-cut-tile bg-[#F9F2F5] border border-[#DEC4CE] p-3 flex flex-col gap-1">
                <span className="text-[11px] font-extrabold ad-contrast-ink-secondary">
                  الخلط الشائع (المُقيّد)
                </span>
                <p className="text-[12px] font-bold ad-contrast-ink-body leading-[1.8]">
                  {activeDistinction.bedroomScenarioWrong}
                </p>
              </div>
              <div className="ad-cut-tile bg-[#FFF2F6] border border-[#DFAAC0] p-3 flex flex-col gap-1">
                <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                  القراءة الواعية (المُحرّرة)
                </span>
                <p className="text-[12px] font-bold ad-contrast-ink-primary leading-[1.8]">
                  {activeDistinction.bedroomScenarioLiberated}
                </p>
              </div>
            </div>

            <div className="ad-mag-cue-band ad-cut-tile p-3 flex items-center justify-between gap-2.5">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                  جملة تُقال بصوتٍ هادئ:
                </span>
                <p className="text-[12px] font-bold ad-contrast-ink-primary leading-[1.75]">
                  «{isHusband ? activeDistinction.phraseToSayHusband : activeDistinction.phraseToSayWife}»
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    `gd-${activeDistinction.id}`,
                    isHusband
                      ? activeDistinction.phraseToSayHusband
                      : activeDistinction.phraseToSayWife
                  )
                }
                aria-label="نسخ الجملة"
                className="min-w-[44px] min-h-[44px] ad-cut-tile border border-[#D8A5B8] bg-white inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                {copiedKey === `gd-${activeDistinction.id}` ? (
                  <Check className="w-4 h-4 text-[#8E184B]" />
                ) : (
                  <Copy className="w-4 h-4 ad-contrast-ink-primary" />
                )}
              </button>
            </div>

            {onOpenDossier && (
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onOpenDossier('dossier-four-distinctions');
                }}
                className="min-h-[44px] w-full px-3.5 ad-cut-tile border border-[#D8A5B8] bg-white/90 text-[12px] font-extrabold ad-contrast-ink-primary inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                اقرئي الملف الكامل: الفواصل الأربعة الذهبية
              </button>
            )}
          </article>
        </div>
      )}
    </section>
  );
}
