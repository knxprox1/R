import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Flame,
  HeartHandshake,
  Home,
  Moon,
  ShieldAlert,
  Sparkles,
  Sun,
} from 'lucide-react';
import './sanctuary.css';
import { loadSanctuaryState, saveSanctuaryState } from './storage';
import type { FavoriteItem, SanctuaryPillarId, SanctuaryRoute, SanctuaryState } from './types';
import { SanctuaryHome } from './components/SanctuaryHome';
import { SafetyOverlay } from './components/SafetyOverlay';
import { BreathPacer } from './components/BreathPacer';
import { NightSessionModal } from './components/NightSessionModal';
import { FavoritesDrawer } from './components/FavoritesDrawer';
import { PillarLiberation } from './pillars/PillarLiberation';
import { PillarFantasy } from './pillars/PillarFantasy';
import { PillarBody } from './pillars/PillarBody';
import { ChamberLibrary } from './chambers/ChamberLibrary';

interface SanctuaryAppProps {
  onClose: () => void;
}

const NAV_ITEMS: { id: SanctuaryPillarId; label: string; Icon: typeof Home }[] = [
  { id: 'home', label: 'المدخل', Icon: Home },
  { id: 'liberation', label: 'التحرّر', Icon: Flame },
  { id: 'fantasy', label: 'الصوت والخيال', Icon: Sparkles },
  { id: 'body', label: 'الجسد', Icon: HeartHandshake },
  { id: 'library', label: 'المكتبة', Icon: BookOpen },
];

export function SanctuaryApp({ onClose }: SanctuaryAppProps) {
  const [state, setState] = useState<SanctuaryState>(() => loadSanctuaryState());
  const [route, setRoute] = useState<SanctuaryRoute>({ pillar: 'home' });
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [breathOpen, setBreathOpen] = useState(false);
  const [nightSessionOpen, setNightSessionOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);

  useEffect(() => {
    saveSanctuaryState(state);
  }, [state]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (breathOpen) setBreathOpen(false);
        else if (nightSessionOpen) setNightSessionOpen(false);
        else if (favoritesOpen) setFavoritesOpen(false);
        else if (safetyOpen) setSafetyOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [breathOpen, nightSessionOpen, favoritesOpen, safetyOpen]);

  const updateState = (updater: (prev: SanctuaryState) => SanctuaryState) => {
    setState((prev) => updater(prev));
  };

  const isFavorite = (id: string) => state.favoriteItems.some((item) => item.id === id);

  const toggleFavorite = (item: Omit<FavoriteItem, 'savedAt'>) => {
    updateState((prev) => {
      const exists = prev.favoriteItems.some((f) => f.id === item.id);
      return {
        ...prev,
        favoriteItems: exists
          ? prev.favoriteItems.filter((f) => f.id !== item.id)
          : [{ ...item, savedAt: Date.now() }, ...prev.favoriteItems],
      };
    });
  };

  const removeFavorite = (id: string) => {
    updateState((prev) => ({
      ...prev,
      favoriteItems: prev.favoriteItems.filter((f) => f.id !== id),
    }));
  };

  const navigate = (pillar: SanctuaryPillarId, subTab?: string) => {
    setRoute({ pillar, subTab });
    document.getElementById('sanctuary-scroll-host')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      data-sanctuary=""
      data-pillar={route.pillar}
      data-dim={state.dimMode ? 'true' : 'false'}
      dir="rtl"
      className="sc-canvas fixed inset-0 z-[90] flex flex-col overflow-hidden text-[#4c1e34]"
      role="region"
      aria-label="الباب المغلق الجديد"
    >
      {/* Strict 3-Zone Top Bar — All 5 Pillars Always Visible */}
      <header className="shrink-0 h-16 px-4 md:px-10 bg-[#ffe8f0]/90 backdrop-blur-md sc-hairline-b flex items-center justify-between gap-4 z-30">
        {/* Zone 1: Back + Wordmark */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="العودة للتطبيق الرئيسي"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#fff7fa] text-[#4c1e34] hover:text-[#360d21] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="sc-font-display text-lg md:text-xl font-bold text-[#360d21] whitespace-nowrap cursor-pointer"
          >
            الباب المغلق
          </button>
        </div>

        {/* Zone 2: Complete 5-Pillar Desktop Navigation */}
        <nav aria-label="أقسام الباب المغلق" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = route.pillar === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`min-h-[44px] text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                  active
                    ? 'border-[#360d21] text-[#360d21] font-bold'
                    : 'border-transparent text-[#7a465f] hover:text-[#4c1e34]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Dim Toggle + Safety */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => updateState((prev) => ({ ...prev, dimMode: !prev.dimMode }))}
            aria-label={state.dimMode ? 'إيقاف التعتيم الليلي' : 'تفعيل التعتيم الليلي'}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#fff7fa] text-[#4c1e34] hover:text-[#360d21] flex items-center justify-center cursor-pointer transition-colors"
          >
            {state.dimMode ? <Sun className="w-4 h-4 text-[#ab3b65]" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setSafetyOpen(true)}
            className="min-h-[44px] px-4 rounded-xl bg-[#9e194d] text-[#fff8fa] text-xs md:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer hover:brightness-110 transition-[filter]"
          >
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>الأمان</span>
          </button>
        </div>
      </header>

      {/* Main Scroll Host */}
      <main
        id="sanctuary-scroll-host"
        className="flex-1 min-h-0 overflow-y-auto sc-no-scrollbar pb-24 md:pb-14 pt-2"
      >
        {route.pillar === 'home' && (
          <SanctuaryHome
            state={state}
            onNavigate={(pillar, subTab) => navigate(pillar, subTab)}
            onOpenNightSession={() => setNightSessionOpen(true)}
            onOpenFavorites={() => setFavoritesOpen(true)}
          />
        )}
        {route.pillar === 'liberation' && (
          <PillarLiberation
            state={state}
            initialTab={route.subTab}
            updateState={updateState}
            onJumpNext={(pillar, subTab) => navigate(pillar, subTab)}
            onToggleFavorite={toggleFavorite}
            isFavorite={isFavorite}
          />
        )}
        {route.pillar === 'fantasy' && (
          <PillarFantasy
            state={state}
            initialTab={route.subTab}
            updateState={updateState}
            onJumpNext={(pillar, subTab) => navigate(pillar, subTab)}
            onToggleFavorite={toggleFavorite}
            isFavorite={isFavorite}
          />
        )}
        {route.pillar === 'body' && (
          <PillarBody
            state={state}
            initialTab={route.subTab}
            updateState={updateState}
            onOpenSafety={() => setSafetyOpen(true)}
            onJumpNext={(pillar) => navigate(pillar)}
          />
        )}
        {route.pillar === 'library' && (
          <ChamberLibrary
            state={state}
            updateState={updateState}
            onToggleFavorite={toggleFavorite}
            isFavorite={isFavorite}
          />
        )}
      </main>

      {/* Complete 5-Pillar Mobile Bottom Dock */}
      <nav
        aria-label="تنقّل الجوال"
        className="md:hidden shrink-0 fixed inset-x-0 bottom-0 h-[66px] px-1 bg-[#ffe8f0]/95 backdrop-blur-md sc-hairline-t grid grid-cols-5 items-center z-30"
      >
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = route.pillar === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => navigate(id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] whitespace-nowrap cursor-pointer ${
                active ? 'text-[#360d21] font-bold' : 'text-[#7a465f]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{label === 'الصوت والخيال' ? 'الخيال' : label}</span>
            </button>
          );
        })}
      </nav>

      {/* Global Safety & Breathing Overlays */}
      <SafetyOverlay
        open={safetyOpen}
        safeword={state.safeword}
        silentSignal={state.silentSignal}
        onClose={() => setSafetyOpen(false)}
        onOpenBreath={() => {
          setSafetyOpen(false);
          setBreathOpen(true);
        }}
        onJumpAftercare={() => {
          setSafetyOpen(false);
          navigate('body', 'aftercare');
        }}
      />

      {breathOpen && (
        <BreathPacer initialProgramId="rair-40" onClose={() => setBreathOpen(false)} />
      )}

      <NightSessionModal
        open={nightSessionOpen}
        onClose={() => setNightSessionOpen(false)}
        onSaveFavorite={toggleFavorite}
        isFavorite={isFavorite}
      />

      <FavoritesDrawer
        open={favoritesOpen}
        items={state.favoriteItems}
        onClose={() => setFavoritesOpen(false)}
        onRemove={removeFavorite}
      />
    </div>
  );
}

export default SanctuaryApp;
