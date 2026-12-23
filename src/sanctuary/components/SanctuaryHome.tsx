import { ArrowLeft, BookOpen, Flame, Heart, Sparkles } from 'lucide-react';
import { SANCTUARY_ASSETS } from '../data/assets';
import { HER_MOOD_DOORWAYS, SANCTUARY_PILLARS } from '../data/chamberMeta';
import type { SanctuaryPillarId, SanctuaryState } from '../types';
import { SanctuaryPlate } from './SanctuaryPlate';

interface SanctuaryHomeProps {
  state: SanctuaryState;
  onNavigate: (pillar: Exclude<SanctuaryPillarId, 'home'>, subTab?: string) => void;
  onOpenNightSession: () => void;
  onOpenFavorites: () => void;
}

function getPillarProgress(
  pillarId: Exclude<SanctuaryPillarId, 'home'>,
  state: SanctuaryState
): string {
  switch (pillarId) {
    case 'liberation':
      return `${state.completedIgnitionPhases.length}/7 مراحل · ${state.burnedShackleIds.length}/12 قيداً`;
    case 'fantasy': {
      const voted = Object.keys(state.swipeWife).length;
      return `${state.unlockedVoiceSteps.length}/4 صوت · ${voted} بوصلة`;
    }
    case 'body':
      return state.covenantSealedAt
        ? `ميثاق مختوم · ${state.completedPartRungs.length}/5 درجات`
        : `${state.completedPartRungs.length}/5 درجات · ${Object.keys(state.bodyZoneVotes).length}/8 مناطق`;
    case 'library':
      return `${state.readDossierIds.length + state.readIssueIds.length}/37 مقروء`;
  }
}

export function SanctuaryHome({
  state,
  onNavigate,
  onOpenNightSession,
  onOpenFavorites,
}: SanctuaryHomeProps) {
  return (
    <div className="sc-enter w-full max-w-7xl mx-auto px-5 md:px-10 py-6 md:py-10 space-y-12">
      {/* Unapologetic Lead Hero — 100% Addressed to Her */}
      <section className="relative rounded-3xl overflow-hidden min-h-[380px] md:min-h-[450px] sc-surface flex items-end">
        <SanctuaryPlate
          src={SANCTUARY_ASSETS.homeHero}
          alt="مساحتكِ السرّية للتحرّر والاشتعال"
          accent="#d6286c"
          className="absolute inset-0 w-full h-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#ffe8f0] via-[#ffe8f0]/75 to-[#ffe8f0]/20"
        />
        <div className="relative z-10 p-7 md:p-12 max-w-3xl space-y-4">
          <p className="text-xs md:text-sm text-[#9e194d] font-semibold">
            موجَّه لكِ وحدكِ · أقصى مستوى من الجرأة والصراحة بلا أقنعة
          </p>
          <h1 className="sc-font-display text-4xl md:text-6xl font-bold text-[#360d21] leading-[1.14]">
            من قطعة ثلج إلى كرة لهب
          </h1>
          <p className="text-sm md:text-lg text-[#4c1e34] leading-relaxed max-w-[54ch]">
            أُعيدَ بناء هذا الباب كله ليكون رحلة واحدة واضحة ومصمّمة لكِ وحدكِ: أربع محطّات مترابطة تحرّر عقلكِ، تطلق صوتكِ وخيالكِ، توقظ جسدكِ وفضولكِ، وتفتح لكِ المكتبة كاملة بلا حذف.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenNightSession}
              className="min-h-[52px] px-7 rounded-xl bg-[#d6286c] text-[#fff8fa] font-bold text-sm inline-flex items-center gap-2 hover:brightness-110 active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>جلسة الليلة (٦ دقائق)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('liberation', 'ignition')}
              className="min-h-[52px] px-7 rounded-xl bg-[#fff7fa]/95 text-[#360d21] border border-[#d6286c]/45 font-bold text-sm inline-flex items-center gap-2 hover:border-[#d6286c] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-4 h-4 text-[#9e194d]" />
              <span>ابدئي الإشعال الآن</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="min-h-[52px] px-7 rounded-xl bg-[#fff7fa]/90 text-[#360d21] border border-[#d6286c]/20 font-bold text-sm inline-flex items-center gap-2 hover:border-[#d6286c]/45 transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>المكتبة الكاملة</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Unboxed Progress Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs md:text-sm text-[#7a465f] sc-tabular pb-4 sc-hairline-b">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-[#360d21] font-semibold">مساركِ الشخصي</span>
          <span aria-hidden="true">·</span>
          <span>{state.burnedShackleIds.length}/12 قيداً محترقاً</span>
          <span aria-hidden="true">·</span>
          <span>{state.completedIgnitionPhases.length}/7 مراحل إشعال</span>
          <span aria-hidden="true">·</span>
          <span>{state.completedRewireDays.length}/14 يوماً</span>
          <span aria-hidden="true">·</span>
          <span>{state.readDossierIds.length + state.readIssueIds.length}/37 قراءة مكتملة</span>
        </div>
        <button
          type="button"
          onClick={onOpenFavorites}
          className="min-h-[38px] px-3.5 rounded-xl bg-[#fff7fa] text-[#360d21] border border-[#d6286c]/15 hover:border-[#d6286c]/55 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          <Heart className="w-3.5 h-3.5 text-[#d6286c]" fill={state.favoriteItems.length > 0 ? 'currentColor' : 'none'} />
          <span>مفضّلتكِ ({state.favoriteItems.length})</span>
        </button>
      </div>

      {/* 5 Direct Mood Doorways */}
      <section className="space-y-5">
        <div className="space-y-1">
          <p className="text-xs text-[#7a465f]">دخول فوري حسب شعوركِ</p>
          <h2 className="sc-font-display text-2xl md:text-3xl font-bold text-[#360d21]">
            من أين تريدين أن تبدئي الليلة؟
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {HER_MOOD_DOORWAYS.map((door) => (
            <button
              key={door.id}
              type="button"
              onClick={() => onNavigate(door.pillar, door.subTab)}
              className="sc-surface rounded-2xl p-5 text-right flex flex-col justify-between gap-4 hover:border-[#d6286c]/35 transition-colors cursor-pointer group"
            >
              <div className="space-y-1.5">
                <h3
                  className="sc-font-display text-base font-bold text-[#360d21] leading-snug group-hover:opacity-90"
                  style={{ color: door.accent }}
                >
                  {door.title}
                </h3>
                <p className="text-xs text-[#4c1e34]/85 leading-relaxed">{door.subtitle}</p>
              </div>
              <div className="flex items-center justify-end text-[#7a465f] group-hover:text-[#360d21] transition-colors">
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4 Deliberate Pillars (No overlapping duplicate rooms) */}
      <section className="space-y-6">
        <div className="space-y-1">
          <p className="text-xs text-[#7a465f]">الهيكل الكامل · ٤ محاور واضحة بلا تكرار</p>
          <h2 className="sc-font-display text-2xl md:text-3xl font-bold text-[#360d21]">
            محطّات رحلتكِ الأربع
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SANCTUARY_PILLARS.map((pillar) => (
            <button
              key={pillar.id}
              type="button"
              onClick={() => onNavigate(pillar.id)}
              className="group sc-surface rounded-2xl overflow-hidden text-right flex flex-col hover:border-[#d6286c]/35 transition-colors cursor-pointer"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <SanctuaryPlate
                  src={pillar.plateSrc}
                  alt={pillar.title}
                  accent={pillar.accent}
                  className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#fff7fa] via-[#fff7fa]/45 to-transparent"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#7a465f] sc-tabular">
                    <span>
                      {pillar.number} · {pillar.axis}
                    </span>
                    <span style={{ color: pillar.accent }}>{getPillarProgress(pillar.id, state)}</span>
                  </div>
                  <h3 className="sc-font-display text-2xl font-bold text-[#360d21] group-hover:text-[#9e194d] transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#4c1e34]/90 leading-relaxed">{pillar.promise}</p>
                </div>

                <div className="flex items-center justify-between pt-3 sc-hairline-t text-xs font-bold text-[#360d21]">
                  <span>افتحي هذه المحطّة</span>
                  <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
