import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Info,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import type {
  Stage1MindMap,
  Stage2ExplorationProfile,
} from '../../../data/forbiddenDoorData';
import { toArabicDigits } from '../../../game/engine';

interface Stage1MapViewProps {
  map: Stage1MindMap;
  onEditStage1: (questionIndex?: number) => void;
  onProceedToStage2: () => void;
}

export function ForbiddenDoorStage1MapView({
  map,
  onEditStage1,
  onProceedToStage2,
}: Stage1MapViewProps) {
  return (
    <div className="flex flex-col gap-4 text-right pb-8 proto-phase-enter" dir="rtl">
      <header className="ad-cut-card ad-surface-porcelain border border-[#DFAAC0] p-4 sm:p-5 flex flex-col gap-2.5">
        <span className="text-[11px] font-extrabold text-[#C2185B] inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>ناتج المرحلة الأولى · بدون درجة أو تصنيف</span>
        </span>
        <h2 className="font-display-ar text-[21px] sm:text-[23px] font-extrabold text-[#360D21] leading-snug">
          خريطة خلفيتكِ الذهنية والمعرفية والنفسية
        </h2>
        <p className="text-[12.5px] font-semibold text-[#5E364A] leading-[1.75]">
          هذه المرآة تعرض ما كشفتِه عن مصادر أفكاركِ وموروثاتكِ ومعلوماتكِ وتناقضاتكِ — دون اختزالكِ في رقم أو إصدار أي حكم عليكِ.
        </p>

        <div className="grid grid-cols-3 gap-2 pt-1 tabular-nums-ar">
          <div className="p-2.5 ad-cut-tile bg-[#FFF7FA] border border-[#E8C5D2] text-center">
            <div className="font-display-ar text-[18px] font-extrabold text-[#C2185B]">
              {toArabicDigits(map.answeredTotal)}
            </div>
            <div className="text-[10px] font-bold text-[#5E364A]">محطة مُجابة</div>
          </div>
          <div className="p-2.5 ad-cut-tile bg-[#FFF7FA] border border-[#E8C5D2] text-center">
            <div className="font-display-ar text-[18px] font-extrabold text-[#8E184B]">
              {toArabicDigits(map.skippedTotal)}
            </div>
            <div className="text-[10px] font-bold text-[#5E364A]">متجاوزة بلا تفسير</div>
          </div>
          <div className="p-2.5 ad-cut-tile bg-[#FFF7FA] border border-[#E8C5D2] text-center">
            <div className="font-display-ar text-[18px] font-extrabold text-[#360D21]">
              {toArabicDigits(map.detectedContradictions.length)}
            </div>
            <div className="text-[10px] font-bold text-[#5E364A]">تناقض مرصود</div>
          </div>
        </div>
      </header>

      {map.dominantDriverLabel && (
        <section className="ad-cut-tile bg-[#360D21] text-white p-4 flex flex-col gap-1">
          <span className="text-[10.5px] font-bold text-[#F4B4CB]">
            العامل الأبرز الذي اخترتِه كمحرّك رئيسي لموقفكِ
          </span>
          <p className="font-display-ar text-[15.5px] font-extrabold leading-snug">
            {map.dominantDriverLabel}
          </p>
        </section>
      )}

      {map.detectedContradictions.length > 0 && (
        <section className="ad-cut-card bg-[#FCEEF3]/80 border border-[#DFAAC0] p-4 flex flex-col gap-2">
          <h3 className="text-[12.5px] font-extrabold text-[#8E184B] inline-flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#C2185B]" aria-hidden="true" />
            <span>تناقضات داخلية كشفتِها بصدق</span>
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {map.detectedContradictions.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 ad-cut-chip bg-white border border-[#DFAAC0] text-[11.5px] font-extrabold text-[#360D21]"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>
      )}

      {(map.knowledgeCheckReview.accuratePicked.length > 0 ||
        map.knowledgeCheckReview.needsReviewPicked.length > 0) && (
        <section className="ad-cut-card ad-surface-porcelain border border-[#E5BCCB] p-4 flex flex-col gap-2.5">
          <h3 className="text-[12.5px] font-extrabold text-[#360D21] inline-flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#C2185B]" aria-hidden="true" />
            <span>لقطة سريعة من معلوماتكِ الحالية</span>
          </h3>
          {map.knowledgeCheckReview.accuratePicked.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-[10.5px] font-extrabold text-[#1E6B47]">
                معلومات دقيقة موجودة لديكِ:
              </span>
              <ul className="space-y-1 text-[11.5px] font-semibold text-[#360D21] list-disc pr-4">
                {map.knowledgeCheckReview.accuratePicked.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {map.knowledgeCheckReview.needsReviewPicked.length > 0 && (
            <div className="flex flex-col gap-1 pt-1">
              <span className="text-[10.5px] font-extrabold text-[#A61C52]">
                تصورات شائعة سنفحصها علمياً في المرحلة الثالثة:
              </span>
              <ul className="space-y-1 text-[11.5px] font-semibold text-[#5E364A] list-disc pr-4">
                {map.knowledgeCheckReview.needsReviewPicked.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* 7-Axis Breakdown */}
      <section className="flex flex-col gap-2.5">
        <h3 className="text-[12px] font-extrabold text-[#8E184B] px-0.5">
          تفصيل المحاور السبعة
        </h3>
        {map.axisSummaries.map((item) => (
          <article
            key={item.axis.id}
            className="ad-cut-tile bg-white/90 border border-[#E8C5D2] p-3.5 flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display-ar text-[14px] font-extrabold text-[#360D21]">
                {item.axis.orderArabic}: {item.axis.title}
              </h4>
              <span className="text-[10px] font-bold text-[#6E4457] tabular-nums-ar shrink-0">
                {toArabicDigits(item.answeredCount)}/{toArabicDigits(item.totalCount)}
              </span>
            </div>

            {item.highlights.length > 0 ? (
              <ul className="space-y-1 text-[11.5px] font-semibold text-[#4D2638] list-disc pr-4 leading-[1.6]">
                {item.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            ) : (
              <p className="text-[11px] font-medium text-[#7B5567]">
                {item.skippedCount > 0
                  ? 'تم تجاوز محطات هذا المحور — لا يُفسَّر التجاوز كرفض أو قبول.'
                  : 'لم تُسجَّل إجابات في هذا المحور بعد.'}
              </p>
            )}

            {item.personalNotes.length > 0 && (
              <div className="mt-1 p-2.5 bg-[#FFF7FA] border-r-2 border-[#C2185B] text-[11.5px] font-semibold text-[#360D21] space-y-1">
                {item.personalNotes.map((note, idx) => (
                  <p key={idx}>«{note}»</p>
                ))}
              </div>
            )}
          </article>
        ))}
      </section>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => onEditStage1(0)}
          className="min-h-[46px] px-3.5 ad-cut-tile border border-[#DFAAC0] bg-white text-[#360D21] text-[12px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          <span>مراجعة ١</span>
        </button>
        <button
          type="button"
          onClick={onProceedToStage2}
          className="flex-1 min-h-[48px] px-4 ad-cut-tile bg-[#C2185B] hover:bg-[#A61C52] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-[0_12px_26px_-12px_rgba(194,24,91,0.55)]"
        >
          <span>الانتقال للمرحلة الثانية: الرغبات والتفضيلات</span>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface Stage2ProfileViewProps {
  profile: Stage2ExplorationProfile;
  onEditStage2: (questionIndex?: number) => void;
  onViewStage1Map: () => void;
  onProceedToStage3Preview: () => void;
}

const STATE_BADGE_STYLES: Record<string, string> = {
  present: 'bg-[#C2185B] text-white border-[#C2185B]',
  conditional: 'bg-[#FCEEF3] text-[#8E184B] border-[#C2185B]/50',
  unsure: 'bg-[#F5EBF0] text-[#5E364A] border-[#D5B5C3]',
  absent: 'bg-[#360D21]/10 text-[#360D21] border-[#360D21]/25',
  unanswered: 'bg-white text-[#7B5567] border-[#E8C5D2]',
};

export function ForbiddenDoorStage2ProfileView({
  profile,
  onEditStage2,
  onViewStage1Map,
  onProceedToStage3Preview,
}: Stage2ProfileViewProps) {
  return (
    <div className="flex flex-col gap-4 text-right pb-8 proto-phase-enter" dir="rtl">
      <header className="ad-cut-card ad-surface-porcelain border border-[#DFAAC0] p-4 sm:p-5 flex flex-col gap-2.5">
        <span className="text-[11px] font-extrabold text-[#C2185B] inline-flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>ناتج المرحلة الثانية · فصل دقيق بين الحالات</span>
        </span>
        <h2 className="font-display-ar text-[21px] sm:text-[23px] font-extrabold text-[#360D21] leading-snug">
          ملفكِ الاستكشافي المفصّل
        </h2>
        <p className="text-[12px] font-semibold text-[#5E364A] leading-[1.75]">
          هذا الملف يفصل بوضوح بين الفضول والانجذاب والخيال والإثارة والرغبة والتفضيل والاستعداد —{' '}
          <strong className="font-extrabold text-[#360D21]">
            لا تُثبت أي حالةٍ حالةً أخرى، ولا يُعدّ أي بند موافقةً على تنفيذ فعلي.
          </strong>
        </p>

        {profile.closingStatement && (
          <blockquote className="mt-1 p-3 ad-cut-tile bg-[#360D21] text-white text-[13px] font-bold leading-[1.7]">
            «{profile.closingStatement}»
          </blockquote>
        )}
      </header>

      {/* 7 Distinct States Grid */}
      <section className="flex flex-col gap-2">
        <h3 className="text-[12.5px] font-extrabold text-[#8E184B] px-0.5">
          مصفوفة الحالات السبع المستقلة
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {profile.distinctStates.map((st) => (
            <div
              key={st.key}
              className="p-3 ad-cut-tile bg-white/90 border border-[#E5BCCB] flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display-ar text-[13.5px] font-extrabold text-[#360D21]">
                  {st.title}
                </span>
                <span
                  className={`px-2 py-0.5 ad-cut-chip border text-[10px] font-extrabold whitespace-nowrap ${
                    STATE_BADGE_STYLES[st.level]
                  }`}
                >
                  {st.levelLabel}
                </span>
              </div>
              <span className="text-[10.5px] font-medium text-[#6E4457]">
                {st.distinctionHint}
              </span>
            </div>
          ))}
        </div>
      </section>

      {profile.coldHotGapLabel && (
        <div className="p-3.5 ad-cut-tile bg-[#FCEEF3]/80 border border-[#DFAAC0] flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-extrabold text-[#8E184B]">
            فجوة «البارد» مقابل «الذروة الساخنة»:
          </span>
          <span className="text-[12px] font-extrabold text-[#360D21]">
            {profile.coldHotGapLabel}
          </span>
        </div>
      )}

      {profile.curiosityItems.length > 0 && (
        <section className="ad-cut-tile bg-white/90 border border-[#E8C5D2] p-3.5 flex flex-col gap-1.5">
          <h4 className="text-[12px] font-extrabold text-[#C2185B]">
            تفاصيل أثارت فضولكِ
          </h4>
          <ul className="space-y-1 text-[11.5px] font-semibold text-[#360D21] list-disc pr-4">
            {profile.curiosityItems.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}

      {profile.fantasyElements.length > 0 && (
        <section className="ad-cut-tile bg-white/90 border border-[#E8C5D2] p-3.5 flex flex-col gap-1.5">
          <h4 className="text-[12px] font-extrabold text-[#8E184B]">
            العناصر النفسية والحسية الجاذبة في الخيال
          </h4>
          <ul className="space-y-1 text-[11.5px] font-semibold text-[#360D21] list-disc pr-4">
            {profile.fantasyElements.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      )}

      {profile.conditions.length > 0 && (
        <section className="ad-cut-tile bg-white/90 border border-[#E8C5D2] p-3.5 flex flex-col gap-1.5">
          <h4 className="text-[12px] font-extrabold text-[#360D21] inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#C2185B]" aria-hidden="true" />
            <span>شروطكِ غير القابلة للتفاوض</span>
          </h4>
          <ul className="space-y-1 text-[11.5px] font-semibold text-[#360D21] list-disc pr-4">
            {profile.conditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}

      {profile.boundaries.length > 0 && (
        <section className="ad-cut-tile bg-[#FFF5F8] border border-[#DFAAC0] p-3.5 flex flex-col gap-1.5">
          <h4 className="text-[12px] font-extrabold text-[#7A1645] inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C2185B]" aria-hidden="true" />
            <span>خطوطكِ الواضحة اليوم</span>
          </h4>
          <ul className="space-y-1 text-[11.5px] font-semibold text-[#360D21] list-disc pr-4">
            {profile.boundaries.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </section>
      )}

      {(profile.burningQuestion || profile.grayAreaNote) && (
        <section className="ad-cut-tile bg-[#FFF7FA] border border-[#E5BCCB] p-3.5 flex flex-col gap-2">
          {profile.burningQuestion && (
            <div>
              <span className="text-[10.5px] font-extrabold text-[#8E184B] block">
                سؤالكِ الصريح المحفوظ للمرحلة المعرفية:
              </span>
              <p className="text-[12px] font-bold text-[#360D21]">«{profile.burningQuestion}»</p>
            </div>
          )}
          {profile.grayAreaNote && (
            <div>
              <span className="text-[10.5px] font-extrabold text-[#8E184B] block">
                منطقتكِ الرمادية (غير محسومة بعد):
              </span>
              <p className="text-[12px] font-bold text-[#360D21]">«{profile.grayAreaNote}»</p>
            </div>
          )}
        </section>
      )}

      <div className="p-3 ad-cut-tile bg-white/70 border border-[#E8C5D2] flex items-start gap-2 text-[11px] font-semibold text-[#5E364A]">
        <Info className="w-4 h-4 shrink-0 text-[#8E184B] mt-0.5" aria-hidden="true" />
        <span>
          أجبتِ على {toArabicDigits(profile.answeredTotal)} من {toArabicDigits(profile.totalQuestions)} محطة
          {profile.skippedTotal > 0
            ? `، وتجاوزتِ ${toArabicDigits(profile.skippedTotal)} محطة دون أي تفسير أو حكم.`
            : '.'}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => onEditStage2(0)}
          className="min-h-[44px] px-3 ad-cut-tile border border-[#DFAAC0] bg-white text-[#360D21] text-[11.5px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span>مراجعة ٢</span>
        </button>
        <button
          type="button"
          onClick={onViewStage1Map}
          className="min-h-[44px] px-3 ad-cut-tile border border-[#DFAAC0] bg-[#FFF7FA] text-[#8E184B] text-[11.5px] font-extrabold cursor-pointer"
        >
          خريطة ١
        </button>
        <button
          type="button"
          onClick={onProceedToStage3Preview}
          className="flex-1 min-h-[46px] px-4 ad-cut-tile bg-[#360D21] hover:bg-[#4D1430] text-white text-[12.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <span>التالي: المرحلة ٣ وحلبة الجنون</span>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface Stage3PreviewProps {
  onBackToProfile: () => void;
  onBackToWelcome: () => void;
}

export function ForbiddenDoorStage3Preview({
  onBackToProfile,
  onBackToWelcome,
}: Stage3PreviewProps) {
  return (
    <div className="flex flex-col gap-4 text-right pb-8 proto-phase-enter" dir="rtl">
      <article className="ad-cut-card bg-gradient-to-b from-[#360D21] to-[#561133] text-white p-5 flex flex-col gap-3 shadow-lg">
        <span className="text-[11px] font-extrabold text-[#F7B6CE] inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>اكتملت الدفعة الأولى · إجاباتكِ محفوظة محلياً</span>
        </span>
        <h2 className="font-display-ar text-[22px] font-extrabold leading-snug">
          جاهزة للمرحلة الثالثة وبوابة «حلبة الجنون»
        </h2>
        <p className="text-[12.5px] text-white/85 leading-[1.8]">
          تم حفظ خريطة المرحلة الأولى وملفكِ الاستكشافي من المرحلة الثانية على جهازكِ بالكامل. المحطات التالية قيد البناء في الدفعات القادمة مباشرة:
        </p>

        <div className="flex flex-col gap-2.5 pt-1">
          <div className="p-3.5 ad-cut-tile bg-white/10 border border-white/15 flex flex-col gap-1">
            <span className="text-[11px] font-extrabold text-[#F7B6CE]">
              الدفعة ٢ · المرحلة الثالثة
            </span>
            <h3 className="font-display-ar text-[15px] font-extrabold">
              التعزيز المعرفي وتوسيع الآفاق (١٢ محوراً) + ميثاق التحرر
            </h3>
            <p className="text-[11.5px] text-white/80 leading-[1.65]">
              تشريح دقيق، تعصيب حسي، علاقة التوتر بالألم دون اختزال، تصحيح المفاهيم الشائعة، متطلبات السلامة، ثم سؤال قرار واحد وميثاق التحرر.
            </p>
          </div>

          <div className="p-3.5 ad-cut-tile bg-white/10 border border-white/15 flex flex-col gap-1">
            <span className="text-[11px] font-extrabold text-[#F7B6CE] inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>الدفعتان ٣ و ٤ · المرحلة الرابعة</span>
            </span>
            <h3 className="font-display-ar text-[15px] font-extrabold">
              حلبة الجنون — THE LIBERATION ARENA (١١ مساراً · L1–L6)
            </h3>
            <p className="text-[11.5px] text-white/80 leading-[1.65]">
              مراجعة شاملة للموروثات، التحرر اللغوي، كسر الخجل، الخيال، التهيئة، الاسترخاء والوعي بالجسد، فهم المتعة، الاستعداد المعرفي، التواصل الفردي، التحديات التطبيقية، والدمج الشخصي.
            </p>
          </div>
        </div>
      </article>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBackToProfile}
          className="flex-1 min-h-[46px] px-4 ad-cut-tile border border-[#DFAAC0] bg-white text-[#360D21] text-[12px] font-extrabold cursor-pointer"
        >
          العودة للملف الاستكشافي
        </button>
        <button
          type="button"
          onClick={onBackToWelcome}
          className="flex-1 min-h-[46px] px-4 ad-cut-tile bg-[#C2185B] text-white text-[12px] font-extrabold cursor-pointer"
        >
          الرئيسية للمراحل
        </button>
      </div>
    </div>
  );
}
