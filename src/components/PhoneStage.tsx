import React, { createContext, useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ThemeMode } from '../data/types';
import type { StageLightTone } from '../game/engine';
import { RoseAtmosphere } from './RoseFiligree';

const PhoneModalContainerContext = createContext<HTMLDivElement | null>(null);

/**
 * بوابة لعرض النوافذ المنبثقة فوق كامل شاشة الهاتف (بما في ذلك شريط التنقل السفلي)
 */
export function PhoneModalPortal({ children }: { children: React.ReactNode }) {
  const container = useContext(PhoneModalContainerContext);
  if (!container) {
    return <>{children}</>;
  }
  return createPortal(children, container);
}

interface PhoneStageProps {
  children: React.ReactNode;
  accentHex?: string;
  stageLight?: StageLightTone;
  themeMode?: ThemeMode;
  motionEnabled?: boolean;
  animationsPaused?: boolean;
  suppressAtmosphere?: boolean;
}

/**
 * إطار العرض الحصري للهاتف (Mobile-Only Portrait Stage)
 * تجربة مصمّمة للجوال فقط بكامل ارتفاع الشاشة دون أي محاكاة لإطارات الحاسوب.
 */
export function PhoneStage({
  children,
  accentHex = '#D6286C',
  stageLight = 'pearl',
  themeMode = 'auto',
  motionEnabled = true,
  animationsPaused = false,
  suppressAtmosphere = false,
}: PhoneStageProps) {
  const [modalContainer, setModalContainer] = useState<HTMLDivElement | null>(null);
  const isDarkAtmosphere =
    themeMode === 'candlelight' || (stageLight === 'plum' && themeMode !== 'silk');

  return (
    <div
      className={`relative h-[100dvh] w-full overflow-hidden flex justify-center transition-colors duration-500 ${
        isDarkAtmosphere ? 'bg-[#18050E]' : 'bg-[#FFF5F9]'
      } ${
        animationsPaused ? 'ad-paused-animations' : ''
      } ${!motionEnabled ? 'ad-motion-off' : ''}`}
    >
      {/* Mobile-Only Portrait Canvas */}
      <main
        data-stage-light={stageLight}
        data-theme-mode={themeMode}
        className={`relative flex flex-col w-full max-w-[440px] h-[100dvh] overflow-hidden transition-[background] duration-500 ${
          isDarkAtmosphere ? 'bg-[#1E0712]' : 'ad-rose-silk-bg'
        }`}
      >
        {/* Top & bottom delicate concentric rose-arch filigree rings strictly clipped */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[396px] h-[396px] rounded-full border border-[#D6286C]/14" />
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-[282px] h-[282px] rounded-full border border-dashed border-[#D69A86]/28" />
          <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[346px] h-[346px] rounded-full border border-[#D6286C]/12" />
        </div>

        {/* Subtle botanical lattice weave */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 ad-petal-lattice opacity-70" />

        {/* Ambient floating petals & shimmer motes */}
        {!suppressAtmosphere && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <RoseAtmosphere accentHex={accentHex} motionEnabled={motionEnabled} />
          </div>
        )}

        {/* Screen content strictly contained with zero scroll */}
        <PhoneModalContainerContext.Provider value={modalContainer}>
          <div className="relative z-10 isolate flex-1 min-h-0 flex flex-col overflow-hidden">
            {children}
          </div>
        </PhoneModalContainerContext.Provider>

        {/* Full-Stage Modal Portal Layer (covers both active screen and BottomNavDock) */}
        <div
          ref={setModalContainer}
          className="pointer-events-none absolute inset-0 z-50 [&>*]:pointer-events-auto"
        />
      </main>
    </div>
  );
}
