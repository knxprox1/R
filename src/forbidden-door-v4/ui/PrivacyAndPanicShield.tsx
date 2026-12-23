/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 4: Welcome & Zero-Knowledge Local Vault Gate, Mid-Session Vault Controls,
 *          and Instant Panic Shield (Esc + Triple-Shift + 1-Tap Decoy Screen).
 *
 * Security Safeguards:
 * - Zero cloud transmission: all vault state stays 100% local via AES-GCM-256 + PBKDF2 (>= 210k iter)
 * - Passcode cleared from component state immediately after key derivation
 * - Uploaded .vault.json backup files size-capped (<= 2 MB) & strictly schema-validated
 * - Panic Shield immediately locks unlocked session & replaces document.title with neutral decoy
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coffee,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Moon,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ForbiddenDoorV4State, PrivacyMode } from '../data/types.ts';
import {
  atomicSecureWipe,
  createUnlockedV4Session,
  exportEncryptedVaultBackup,
  ForbiddenDoorVaultError,
  importEncryptedVaultBackup,
  isV4WebCryptoAvailable,
  NEUTRAL_TAB_TITLE,
  persistV4Vault,
  promoteIncognitoToVault,
  unlockStoredV4Vault,
  validateV4Passcode,
  ZERO_KNOWLEDGE_PASSCODE_NOTICE,
  type UnlockedV4VaultSession,
} from '../data/vault.ts';
import { createInitialV4State } from '../data/funnelEngine.ts';
import { getForbiddenDoorTheme } from './themeTokens.ts';

const MAX_BACKUP_FILE_BYTES = 2 * 1024 * 1024; // 2 MB cap

// ── 1. Instant Panic Shield Hook (Esc + Triple-Shift) ────────────────────────

export function usePanicShieldHotkeys(
  enabled: boolean,
  onTriggerPanic: () => void
): void {
  const shiftTimestampsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onTriggerPanic();
        return;
      }

      if (e.key === 'Shift') {
        const now = Date.now();
        const recent = shiftTimestampsRef.current.filter((t) => now - t < 1200);
        recent.push(now);
        shiftTimestampsRef.current = recent;
        if (recent.length >= 3) {
          shiftTimestampsRef.current = [];
          e.preventDefault();
          onTriggerPanic();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onTriggerPanic]);
}

// ── 2. Neutral Decoy Screen (Instant Panic Shield) ───────────────────────────

export interface PanicDecoyScreenProps {
  onResumePrivateSpace: () => void;
}

export const PanicDecoyScreen: React.FC<PanicDecoyScreenProps> = ({
  onResumePrivateSpace,
}) => {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const prevTitle = document.title;
    document.title = NEUTRAL_TAB_TITLE;
    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[120] bg-[#FAF8F5] text-[#2B2623] overflow-y-auto px-4 sm:px-6 py-10"
      role="dialog"
      aria-modal="true"
      aria-label="مفكرة شاي المساء والقراءة الهادئة"
    >
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="border-b border-[#E7E1D8] pb-5 space-y-2">
          <p className="text-xs text-[#7C7166]">مفكرة يومية · مشروبات دافئة</p>
          <h1 className="font-display-ar text-2xl sm:text-3xl font-bold text-[#2B2623]">
            روتين شاي المساء العشبي والقراءة الهادئة
          </h1>
          <p className="text-sm text-[#5D534B] leading-relaxed">
            ملاحظات بسيطة لتحضير مشروب مسائي دافئ يساعد على الاسترخاء قبل النوم دون كافيين.
          </p>
        </header>

        <article className="bg-white rounded-2xl border border-[#E7E1D8] p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#5B4938]">
            <Coffee className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-display-ar text-lg font-bold">
              وصفة البابونج والنعناع والعسل
            </h2>
          </div>
          <ul className="space-y-2.5 text-[15px] leading-relaxed text-[#463D36]">
            <li>ملعقة صغيرة من زهور البابونج المجففة مع بضع أوراق نعناع طازجة.</li>
            <li>كوب ماء ساخن (تُترك الأعشاب مغطاة ٥ دقائق للحفاظ على الزيوت العطرية).</li>
            <li>نصف ملعقة عسل طبيعي أو شريحة ليمون خفيفة بعد أن يهدأ البخار قليلاً.</li>
          </ul>
        </article>

        <article className="bg-white rounded-2xl border border-[#E7E1D8] p-6 space-y-3">
          <h2 className="font-display-ar text-lg font-bold text-[#2B2623]">
            قائمة قراءة مسائية مقترحة
          </h2>
          <p className="text-sm leading-relaxed text-[#5D534B]">
            تخصيص ١٥ دقيقة للقراءة الورقية مع إضاءة دافئة خافتة وإبعاد الهاتف عن السرير يحسّن جودة النوم ويهيئ لصباح أهدأ.
          </p>
        </article>

        <footer className="pt-8 flex justify-end">
          <button
            type="button"
            onClick={onResumePrivateSpace}
            className="min-h-[44px] px-4 py-2 text-xs text-[#8C8177] hover:text-[#463D36] rounded-lg transition-colors"
          >
            العودة إلى المساحة الخاصة
          </button>
        </footer>
      </div>
    </div>
  );
};

// ── 3. Persistent Sanctuary Header Bar (Panic Shield + Theme + Vault Lock) ───

export interface SanctuaryTopBarProps {
  candlelightMode: boolean;
  privacyMode: PrivacyMode;
  stageLabel: string;
  onToggleTheme: () => void;
  onOpenVaultControls: () => void;
  onTriggerPanic: () => void;
  onExitOverlay?: () => void;
}

export const SanctuaryTopBar: React.FC<SanctuaryTopBarProps> = ({
  candlelightMode,
  privacyMode,
  stageLabel,
  onToggleTheme,
  onOpenVaultControls,
  onTriggerPanic,
  onExitOverlay,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);

  return (
    <header
      dir="rtl"
      className={`shrink-0 sticky top-0 z-40 border-b print:hidden ${t.border} ${
        candlelightMode ? 'bg-[#1E0713]/95' : 'bg-[#FFF7FA]/95'
      } backdrop-blur-md`}
    >
      <div className="max-w-5xl mx-auto px-3 sm:px-6 min-h-[56px] py-2 flex items-center justify-between gap-2">
        {/* Brand & Current Stage (Unboxed editorial typography) */}
        <div className="min-w-0 flex items-center gap-2">
          {onExitOverlay && (
            <button
              type="button"
              onClick={onExitOverlay}
              aria-label="إغلاق مساحة الباب المغلق"
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center ${t.ghostBtn}`}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <div className="min-w-0">
            <p className={`font-display-ar text-sm sm:text-base font-bold truncate ${t.inkPrimary}`}>
              الباب المغلق
            </p>
            <p className={`text-[11px] sm:text-xs truncate ${t.inkMuted}`}>
              {stageLabel} ·{' '}
              {privacyMode === 'encrypted-vault' ? 'خزنة مشفّرة' : 'جلسة مؤقتة'}
            </p>
          </div>
        </div>

        {/* Actions: Theme + Vault + High-Visibility Instant Panic Shield (>= 44px) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={candlelightMode ? 'التبديل إلى وضع النهار الحريري' : 'التبديل إلى وضع ضوء الشموع الليلي'}
            title={candlelightMode ? 'وضع النهار الحريري' : 'وضع ضوء الشموع'}
            className={`min-h-[44px] min-w-[44px] px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-medium transition-colors ${t.secondaryBtn}`}
          >
            {candlelightMode ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="hidden md:inline">
              {candlelightMode ? 'نهار حريري' : 'ضوء الشموع'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenVaultControls}
            aria-label="إعدادات الخصوصية والخزنة المشفّرة"
            className={`min-h-[44px] min-w-[44px] px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-medium transition-colors ${t.secondaryBtn}`}
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">
              {privacyMode === 'encrypted-vault' ? 'الخزنة' : 'حفظ برمز'}
            </span>
          </button>

          <button
            type="button"
            onClick={onTriggerPanic}
            aria-label="إخفاء الشاشة فوراً إلى صفحة محايدة"
            className={`min-h-[44px] px-3 sm:px-3.5 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold transition-colors ${t.primaryBtn}`}
          >
            <Shield className="w-4 h-4" aria-hidden="true" />
            <span>إخفاء فوري</span>
          </button>
        </div>
      </div>
    </header>
  );
};

// ── 4. Welcome & Zero-Knowledge Local Vault Gate ─────────────────────────────

export interface PrivacyVaultGateProps {
  candlelightMode: boolean;
  hasExistingVault: boolean;
  lockedReason?: 'idle' | 'hidden' | 'manual' | null;
  onEnterIncognito: (initialState: ForbiddenDoorV4State) => void;
  onUnlockVault: (state: ForbiddenDoorV4State, session: UnlockedV4VaultSession) => void;
  onVaultWiped: () => void;
  onToggleTheme: () => void;
}

export const PrivacyVaultGate: React.FC<PrivacyVaultGateProps> = ({
  candlelightMode,
  hasExistingVault,
  lockedReason,
  onEnterIncognito,
  onUnlockVault,
  onVaultWiped,
  onToggleTheme,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const cryptoAvailable = isV4WebCryptoAvailable();

  const [modeTab, setModeTab] = useState<'unlock' | 'create' | 'restore'>(
    hasExistingVault ? 'unlock' : 'create'
  );
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmWipeStep, setConfirmWipeStep] = useState(false);
  const [backupFileText, setBackupFileText] = useState<string | null>(null);
  const [backupFileName, setBackupFileName] = useState<string | null>(null);

  useEffect(() => {
    setModeTab(hasExistingVault ? 'unlock' : 'create');
    setErrorMsg(null);
    setConfirmWipeStep(false);
  }, [hasExistingVault]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const validationErr = validateV4Passcode(passcode);
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }

    setBusy(true);
    try {
      const { state, session } = await unlockStoredV4Vault(passcode);
      setPasscode('');
      onUnlockVault(state, session);
    } catch (err) {
      if (err instanceof ForbiddenDoorVaultError && err.code === 'INVALID_PASSCODE') {
        setErrorMsg('الرمز غير مطابق للخزنة المحفوظة. أعيدي المحاولة بهدوء.');
      } else if (err instanceof ForbiddenDoorVaultError && err.code === 'CORRUPTED_VAULT') {
        setErrorMsg('تعذّر قراءة ملف الخزنة المحلي. يمكنكِ استعادة نسخة احتياطية أو البدء من جديد.');
      } else {
        setErrorMsg('تعذّر فتح الخزنة الآن. تحققي من المتصفح وحاولي مجدداً.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCreateVaultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const validationErr = validateV4Passcode(passcode);
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }
    if (passcode.trim() !== confirmPasscode.trim()) {
      setErrorMsg('تأكيد الرمز غير متطابق؛ تأكدي من كتابة الرمز نفسه في الخانتين.');
      return;
    }

    setBusy(true);
    try {
      const initialState = createInitialV4State();
      initialState.candlelightMode = candlelightMode;
      initialState.activeStage = 'stage1';
      const session = await createUnlockedV4Session(passcode);
      await persistV4Vault(initialState, session);
      setPasscode('');
      setConfirmPasscode('');
      onUnlockVault(initialState, session);
    } catch {
      setErrorMsg('تعذّر إنشاء الخزنة المشفّرة على هذا المتصفح. يمكنكِ الدخول بالجلسة المؤقتة.');
    } finally {
      setBusy(false);
    }
  };

  const handleBackupFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BACKUP_FILE_BYTES) {
      setErrorMsg('حجم الملف أكبر من المتوقع لنسخة الخزنة الاحتياطية.');
      return;
    }
    try {
      const text = await file.text();
      setBackupFileText(text);
      setBackupFileName(file.name);
    } catch {
      setErrorMsg('تعذّرت قراءة الملف المختار.');
    }
  };

  const handleRestoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!backupFileText) {
      setErrorMsg('اختاري ملف النسخة المشفّرة أولاً.');
      return;
    }
    const validationErr = validateV4Passcode(passcode);
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }

    setBusy(true);
    try {
      const { state, session } = await importEncryptedVaultBackup(backupFileText, passcode);
      await persistV4Vault(state, session);
      setPasscode('');
      setBackupFileText(null);
      setBackupFileName(null);
      onUnlockVault(state, session);
    } catch (err) {
      if (err instanceof ForbiddenDoorVaultError && err.code === 'INVALID_PASSCODE') {
        setErrorMsg('الرمز لا يطابق هذه النسخة الاحتياطية المشفّرة.');
      } else {
        setErrorMsg('هذا الملف ليس نسخة خزنة صالحة أو تعرض للتلف.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleStartIncognito = () => {
    const fresh = createInitialV4State();
    fresh.candlelightMode = candlelightMode;
    fresh.activeStage = 'stage1';
    onEnterIncognito(fresh);
  };

  const handleAtomicWipe = () => {
    atomicSecureWipe();
    setPasscode('');
    setConfirmPasscode('');
    setConfirmWipeStep(false);
    setErrorMsg(null);
    onVaultWiped();
  };

  return (
    <section
      dir="rtl"
      className={`w-full min-h-[82vh] ${t.canvas} px-4 sm:px-6 py-8 sm:py-12`}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Editorial Sanctuary Intro */}
        <header className="space-y-3.5">
          <div className="flex items-center justify-between gap-4">
            <p className={`text-xs sm:text-sm font-medium ${t.accentText}`}>
              مساحة فردية خاصة بالزوجة وحدها · صفر سحابة · صفر أحكام
            </p>
            <button
              type="button"
              onClick={onToggleTheme}
              className={`min-h-[44px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 ${t.secondaryBtn}`}
            >
              {candlelightMode ? (
                <>
                  <Sun className="w-4 h-4" aria-hidden="true" />
                  <span>وضع النهار الحريري</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" aria-hidden="true" />
                  <span>وضع ضوء الشموع</span>
                </>
              )}
            </button>
          </div>

          <h1 className={`font-display-ar text-2xl sm:text-4xl font-bold leading-tight ${t.inkPrimary}`}>
            الباب المغلق… غرفتكِ الآمنة للمعرفة والوضوح
          </h1>

          <p className={`text-sm sm:text-base leading-relaxed max-w-2xl ${t.inkSecondary}`}>
            رحلة فردية هادئة لفهم الموروثات، قراءة إشارات الجسد والأعصاب، وتصحيح الحقائق الطبية بصراحة محترمة—دون درجات، ودون إلزام بأي قرار، وبخصوصية كاملة لا تغادر جهازكِ أبداً.
          </p>
        </header>

        {lockedReason && (
          <div
            className={`rounded-2xl border ${t.borderStrong} ${t.calmNoteSurface} p-4 text-sm leading-relaxed ${t.inkPrimary}`}
          >
            {lockedReason === 'idle' &&
              'تم قفل الخزنة تلقائياً بعد ٣ دقائق من التوقف حمايةً لخصوصيتكِ.'}
            {lockedReason === 'hidden' &&
              'تم قفل الخزنة تلقائياً عند مغادرة الصفحة أو التبديل لتطبيق آخر.'}
            {lockedReason === 'manual' &&
              'الخزنة مقفلة الآن بأمان. أدخلي رمزكِ الخاص للمتابعة من حيث توقفتِ.'}
          </div>
        )}

        {/* Above-the-Fold Instant Start Action (Zero Scroll Needed on Mobile & Desktop) */}
        {!hasExistingVault && (
          <div
            className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
          >
            <div className="space-y-1">
              <p className={`text-xs font-semibold ${t.accentText}`}>
                دخول فوري بضغطة واحدة · بلا أي حفظ على الجهاز
              </p>
              <h2 className={`font-display-ar text-lg sm:text-xl font-bold ${t.inkPrimary}`}>
                ابدئي جلستكِ الهادئة الآن
              </h2>
              <p className={`text-xs sm:text-sm leading-relaxed ${t.inkSecondary}`}>
                تبقى إجاباتكِ مؤقتة وتختفي عند الإغلاق، ويمكنكِ حفظها برمز سري في أي لحظة أثناء الرحلة.
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartIncognito}
              className={`w-full sm:w-auto shrink-0 min-h-[50px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold flex items-center justify-center gap-2 ${t.primaryBtn}`}
            >
              <span>الدخول بجلسة مؤقتة الآن</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Dual-Column Entry Architecture */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Column: Local Encrypted Vault */}
          <div className={`lg:col-span-7 rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-7 space-y-5`}>
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className={`text-xs font-semibold ${t.accentText}`}>
                  خزنة محلية مشفّرة على جهازكِ فقط
                </p>
                <h2 className={`font-display-ar text-xl font-bold ${t.inkPrimary}`}>
                  {modeTab === 'unlock'
                    ? 'افتحي خزنتكِ الخاصة'
                    : modeTab === 'restore'
                      ? 'استعادة نسخة مشفّرة محفوظة'
                      : 'أو أنشئي خزنة مشفّرة برمزكِ'}
                </h2>
              </div>
              <KeyRound className={`w-5 h-5 shrink-0 ${t.accentText}`} aria-hidden="true" />
            </div>

            {!hasExistingVault && (
              <div className="flex items-center gap-2 border-b pb-3 border-current/10">
                <button
                  type="button"
                  onClick={() => {
                    setModeTab('create');
                    setErrorMsg(null);
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                    modeTab === 'create' ? t.activeCard : t.inactiveCard
                  }`}
                >
                  خزنة جديدة
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModeTab('restore');
                    setErrorMsg(null);
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                    modeTab === 'restore' ? t.activeCard : t.inactiveCard
                  }`}
                >
                  استعادة ملف مشفّر
                </button>
              </div>
            )}

            {!cryptoAvailable ? (
              <div className="space-y-3">
                <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                  التشفير المحلي غير متاح في بيئة هذا المتصفح حالياً؛ يمكنكِ المتابعة فوراً عبر الجلسة المؤقتة بلا حفظ.
                </p>
                {hasExistingVault && (
                  <button
                    type="button"
                    onClick={handleStartIncognito}
                    className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 ${t.primaryBtn}`}
                  >
                    <span>الدخول بجلسة مؤقتة الآن</span>
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : modeTab === 'unlock' ? (
              <form onSubmit={handleUnlockSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="fd-unlock-passcode"
                    className={`block text-sm font-medium ${t.inkPrimary}`}
                  >
                    رمز الخزنة الشخصي
                  </label>
                  <div className="relative">
                    <input
                      id="fd-unlock-passcode"
                      type={showPasscode ? 'text' : 'password'}
                      autoComplete="off"
                      spellCheck={false}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="أدخلي رمزكِ الخاص"
                      className={`w-full min-h-[48px] px-4 pl-12 rounded-xl text-base ${t.inputField}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((v) => !v)}
                      aria-label={showPasscode ? 'إخفاء الرمز' : 'إظهار الرمز'}
                      className={`absolute left-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg ${t.inkMuted}`}
                    >
                      {showPasscode ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className={`text-sm leading-relaxed ${t.warningText}`}>
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60 ${t.primaryBtn}`}
                >
                  <span>{busy ? 'جارٍ فك التشفير محلياً…' : 'فتح الخزنة والمتابعة'}</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>

                <p className={`text-xs leading-relaxed ${t.inkMuted}`}>
                  {ZERO_KNOWLEDGE_PASSCODE_NOTICE}
                </p>

                {/* Two-Step Safe Wipe if Passcode Forgotten */}
                <div className="pt-3 border-t border-current/10">
                  {!confirmWipeStep ? (
                    <button
                      type="button"
                      onClick={() => setConfirmWipeStep(true)}
                      className={`min-h-[44px] text-xs font-medium ${t.inkMuted} hover:underline`}
                    >
                      نسيتِ الرمز؟ مسح الخزنة والبدء من جديد
                    </button>
                  ) : (
                    <div className={`rounded-xl border ${t.warningBorder} ${t.warningSurface} p-4 space-y-3`}>
                      <p className={`text-xs sm:text-sm leading-relaxed ${t.warningText}`}>
                        سيُمسح محتوى الخزنة المشفّرة من هذا الجهاز نهائياً ولن يمكن استرجاعه دون نسخة احتياطية.
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleAtomicWipe}
                          className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#9F1239] text-white hover:bg-[#BE123C]"
                        >
                          تأكيد المسح الشامل
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmWipeStep(false)}
                          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium ${t.secondaryBtn}`}
                        >
                          تراجع
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            ) : modeTab === 'create' ? (
              <form onSubmit={handleCreateVaultSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="fd-create-passcode"
                    className={`block text-sm font-medium ${t.inkPrimary}`}
                  >
                    اختاري رمزاً خاصاً بكِ (٤ خانات فأكثر)
                  </label>
                  <div className="relative">
                    <input
                      id="fd-create-passcode"
                      type={showPasscode ? 'text' : 'password'}
                      autoComplete="new-password"
                      spellCheck={false}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="مثال: كلمة أو أرقام تحفظينها وحدكِ"
                      className={`w-full min-h-[48px] px-4 pl-12 rounded-xl text-base ${t.inputField}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((v) => !v)}
                      aria-label={showPasscode ? 'إخفاء الرمز' : 'إظهار الرمز'}
                      className={`absolute left-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg ${t.inkMuted}`}
                    >
                      {showPasscode ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="fd-confirm-passcode"
                    className={`block text-sm font-medium ${t.inkPrimary}`}
                  >
                    تأكيد الرمز
                  </label>
                  <input
                    id="fd-confirm-passcode"
                    type={showPasscode ? 'text' : 'password'}
                    autoComplete="new-password"
                    spellCheck={false}
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="أعيدي كتابة الرمز نفسه"
                    className={`w-full min-h-[48px] px-4 rounded-xl text-base ${t.inputField}`}
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className={`text-sm leading-relaxed ${t.warningText}`}>
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60 ${t.secondaryBtn}`}
                >
                  <span>{busy ? 'جارٍ تهيئة الخزنة المشفّرة…' : 'تفعيل الخزنة والبدء'}</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>

                <p className={`text-xs leading-relaxed ${t.inkMuted}`}>
                  {ZERO_KNOWLEDGE_PASSCODE_NOTICE}
                </p>
              </form>
            ) : (
              <form onSubmit={handleRestoreSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="fd-restore-file"
                    className={`block text-sm font-medium ${t.inkPrimary}`}
                  >
                    اختاري ملف النسخة الاحتياطية المشفّرة
                  </label>
                  <label
                    htmlFor="fd-restore-file"
                    className={`w-full min-h-[52px] px-4 py-3 rounded-xl border border-dashed ${t.borderStrong} ${t.surfaceSoft} flex items-center justify-between gap-2 cursor-pointer`}
                  >
                    <span className={`text-sm truncate ${t.inkSecondary}`}>
                      {backupFileName ?? 'اضغطي لاختيار ملف النسخة من جهازكِ'}
                    </span>
                    <Upload className={`w-4 h-4 shrink-0 ${t.accentText}`} aria-hidden="true" />
                  </label>
                  <input
                    id="fd-restore-file"
                    type="file"
                    accept=".json,application/json"
                    onChange={handleBackupFileSelected}
                    className="sr-only"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="fd-restore-passcode"
                    className={`block text-sm font-medium ${t.inkPrimary}`}
                  >
                    رمز فك التشفير الخاص بهذه النسخة
                  </label>
                  <input
                    id="fd-restore-passcode"
                    type={showPasscode ? 'text' : 'password'}
                    autoComplete="off"
                    spellCheck={false}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="أدخلي رمز النسخة"
                    className={`w-full min-h-[48px] px-4 rounded-xl text-base ${t.inputField}`}
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className={`text-sm leading-relaxed ${t.warningText}`}>
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60 ${t.primaryBtn}`}
                >
                  <span>{busy ? 'جارٍ فك التشفير والاستعادة…' : 'استعادة الخزنة والمتابعة'}</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>

          {/* Secondary Column: Safety Promises (+ Incognito shortcut when existing vault exists) */}
          <div className="lg:col-span-5 space-y-5">
            {hasExistingVault && (
              <div className={`rounded-2xl border ${t.border} ${t.surface} p-5 sm:p-6 space-y-4`}>
                <div className="space-y-1.5">
                  <p className={`text-xs font-semibold ${t.inkMuted}`}>
                    أو ابدئي جلسة منفصلة بلا حفظ
                  </p>
                  <h2 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
                    جلسة مؤقتة تختفي عند الإغلاق
                  </h2>
                  <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                    تبقى إجاباتكِ في الذاكرة المؤقتة فقط ولا تمسّ خزنتكِ المحفوظة.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleStartIncognito}
                  className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 ${t.secondaryBtn}`}
                >
                  <span>الدخول بجلسة مؤقتة الآن</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className={`rounded-2xl border ${t.border} ${t.surfaceSoft} p-5 space-y-3`}>
              <div className="flex items-center gap-2">
                <ShieldCheck className={`w-4 h-4 shrink-0 ${t.accentText}`} aria-hidden="true" />
                <h3 className={`text-sm font-bold ${t.inkPrimary}`}>
                  ضماناتكِ الثابتة داخل الباب المغلق
                </h3>
              </div>
              <ul className={`space-y-2 text-xs sm:text-sm leading-relaxed ${t.inkSecondary}`}>
                <li>١٠٠٪ لكِ وحدكِ؛ لا توجد أي شاشة أو حساب أو مشاركة مع الزوج.</li>
                <li>لا تُرفع أي إجابة إلى السحابة أو أي خادم خارجي مطلقاً.</li>
                <li>زر «إخفاء فوري» في الأعلى يحوّل الشاشة فوراً إلى صفحة محايدة.</li>
                <li>كل سؤال قابل للتخطي بهدوء، والتوقف في أي لحظة حقّ كامل بلا تبرير.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ── 5. Mid-Session Vault Controls & Incognito-to-Vault Promotion Sheet ───────

export interface VaultControlsSheetProps {
  open: boolean;
  candlelightMode: boolean;
  privacyMode: PrivacyMode;
  currentState: ForbiddenDoorV4State;
  onClose: () => void;
  onPromotedToVault: (session: UnlockedV4VaultSession) => void;
  onLockNow: () => void;
  onAtomicWipe: () => void;
}

export const VaultControlsSheet: React.FC<VaultControlsSheetProps> = ({
  open,
  candlelightMode,
  privacyMode,
  currentState,
  onClose,
  onPromotedToVault,
  onLockNow,
  onAtomicWipe,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [exportPasscode, setExportPasscode] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);

  if (!open) return null;

  const handlePromote = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    const err = validateV4Passcode(passcode);
    if (err) {
      setErrorMsg(err);
      return;
    }
    if (passcode.trim() !== confirmPasscode.trim()) {
      setErrorMsg('تأكيد الرمز غير متطابق.');
      return;
    }
    setBusy(true);
    try {
      const { session } = await promoteIncognitoToVault(currentState, passcode);
      setPasscode('');
      setConfirmPasscode('');
      setFeedback('تم حفظ جلستكِ الحالية داخل خزنة مشفّرة برمزكِ دون فقدان أي إجابة.');
      onPromotedToVault(session);
    } catch {
      setErrorMsg('تعذّر إنشاء الخزنة المحلية على هذا المتصفح.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    const err = validateV4Passcode(exportPasscode);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setBusy(true);
    try {
      const json = await exportEncryptedVaultBackup(currentState, exportPasscode);
      setExportPasscode('');
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sanctuary-backup-${new Date().toISOString().slice(0, 10)}.vault.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setFeedback('تم تنزيل النسخة الاحتياطية المشفّرة على جهازكِ فقط.');
    } catch {
      setErrorMsg('تعذّر تجهيز النسخة الاحتياطية المشفّرة.');
    } finally {
      setBusy(false);
    }
  };

  const handleWipeConfirmed = () => {
    atomicSecureWipe();
    setConfirmWipe(false);
    onAtomicWipe();
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات الخصوصية والخزنة المشفّرة"
    >
      <div
        className={`w-full sm:max-w-lg max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-6 space-y-5`}
      >
        <div className="flex items-center justify-between gap-3 border-b pb-3 border-current/10">
          <div className="space-y-0.5">
            <h2 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
              الخصوصية والخزنة المحلية
            </h2>
            <p className={`text-xs ${t.inkMuted}`}>
              {privacyMode === 'encrypted-vault'
                ? 'وضع الخزنة المشفّرة نشط · القفل التلقائي بعد ٣ دقائق'
                : 'وضع الجلسة المؤقتة نشط · لم يُحفظ شيء على الجهاز بعد'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الخصوصية"
            className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center ${t.ghostBtn}`}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {feedback && (
          <div className={`rounded-xl border ${t.borderStrong} ${t.calmNoteSurface} p-3.5 text-sm ${t.inkPrimary}`}>
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div role="alert" className={`rounded-xl border ${t.warningBorder} ${t.warningSurface} p-3.5 text-sm ${t.warningText}`}>
            {errorMsg}
          </div>
        )}

        {/* Incognito-to-Vault Seamless Mid-Session Promotion */}
        {privacyMode === 'incognito-ram' ? (
          <form onSubmit={handlePromote} className="space-y-3">
            <h3 className={`text-sm font-bold ${t.inkPrimary}`}>
              حفظ جلستكِ الحالية في خزنة مشفّرة
            </h3>
            <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
              تُشَفّر جميع إجاباتكِ الحالية محلياً دون أن يضيع أي تقدّم.
            </p>
            <input
              type="password"
              autoComplete="new-password"
              spellCheck={false}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="اختاري رمزاً (٤ خانات فأكثر)"
              className={`w-full min-h-[46px] px-4 rounded-xl text-sm ${t.inputField}`}
            />
            <input
              type="password"
              autoComplete="new-password"
              spellCheck={false}
              value={confirmPasscode}
              onChange={(e) => setConfirmPasscode(e.target.value)}
              placeholder="تأكيد الرمز"
              className={`w-full min-h-[46px] px-4 rounded-xl text-sm ${t.inputField}`}
            />
            <button
              type="submit"
              disabled={busy}
              className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold ${t.primaryBtn}`}
            >
              {busy ? 'جارٍ التشفير والحفظ…' : 'تحويل الجلسة إلى خزنة مشفّرة'}
            </button>
            <p className={`text-xs leading-relaxed ${t.inkMuted}`}>
              {ZERO_KNOWLEDGE_PASSCODE_NOTICE}
            </p>
          </form>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={onLockNow}
              className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 ${t.secondaryBtn}`}
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>قفل الخزنة الآن</span>
            </button>

            <form
              onSubmit={handleExportBackup}
              className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-3`}
            >
              <div className="flex items-center gap-2">
                <Download className={`w-4 h-4 ${t.accentText}`} aria-hidden="true" />
                <h3 className={`text-sm font-bold ${t.inkPrimary}`}>
                  تنزيل نسخة احتياطية مشفّرة
                </h3>
              </div>
              <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                ملف مشفّر لا يُفتح إلا برمزكِ، محفوظ على جهازكِ الشخصي فقط.
              </p>
              <input
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={exportPasscode}
                onChange={(e) => setExportPasscode(e.target.value)}
                placeholder="أدخلي رمز التشفير للنسخة الاحتياطية"
                className={`w-full min-h-[44px] px-3.5 rounded-xl text-sm ${t.inputField}`}
              />
              <button
                type="submit"
                disabled={busy}
                className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold ${t.secondaryBtn}`}
              >
                {busy ? 'جارٍ تجهيز الملف…' : 'تنزيل النسخة المشفّرة'}
              </button>
            </form>
          </div>
        )}

        {/* Atomic Secure Wipe */}
        <div className="pt-3 border-t border-current/10 space-y-2.5">
          {!confirmWipe ? (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-2 ${t.warningText}`}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>مسح شامل وفوري لجميع البيانات من هذا الجهاز</span>
            </button>
          ) : (
            <div className={`rounded-xl border ${t.warningBorder} ${t.warningSurface} p-4 space-y-3`}>
              <div className="flex items-start gap-2">
                <ShieldAlert className={`w-4 h-4 shrink-0 mt-0.5 ${t.warningText}`} aria-hidden="true" />
                <p className={`text-xs sm:text-sm leading-relaxed ${t.warningText}`}>
                  سيُزال كل أثر للخزنة والإجابات فوراً من هذا الجهاز دون إمكانية استرجاع.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleWipeConfirmed}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#9F1239] text-white hover:bg-[#BE123C]"
                >
                  تأكيد المسح الفوري
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmWipe(false)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium ${t.secondaryBtn}`}
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
