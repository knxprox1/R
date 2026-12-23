import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Shield,
  ShieldOff,
  Trash2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import {
  createEncryptedBackupJson,
  isWebCryptoAvailable,
  ProtocolVaultError,
  restoreEncryptedBackupJson,
  validatePasscode,
  type ProtocolVaultPayload,
} from '../../../data/protocolVault';
import type { ProtocolDraftState, SavedProtocolRecord } from '../../../data/magazineLiveProtocols';

interface ProtocolLockGateProps {
  title: string;
  onUnlock: (passcode: string) => Promise<void>;
  onEnterIncognito: () => void;
  onWipeEncrypted: () => void;
  onExit: () => void;
}

export function ProtocolLockGate({
  title,
  onUnlock,
  onEnterIncognito,
  onWipeEncrypted,
  onExit,
}: ProtocolLockGateProps) {
  const [passcode, setPasscode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validatePasscode(passcode);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onUnlock(passcode);
      setPasscode('');
    } catch (err) {
      if (err instanceof ProtocolVaultError) {
        if (err.code === 'INVALID_PASSCODE') {
          setError('الرمز غير صحيح. حاولي مرة أخرى.');
        } else if (err.code === 'CORRUPTED_VAULT') {
          setError('تعذّر قراءة البيانات المشفّرة. يمكنكِ مسحها والبدء من جديد أو استعادة نسخة احتياطية.');
        } else {
          setError('متصفحكِ لا يدعم فك التشفير في هذا الوضع.');
        }
      } else {
        setError('تعذّر فتح القفل حالياً.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[105] bg-[#FFF7FA] text-[#360D21] flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-sm bg-white border border-[#E8C5D2] ad-cut-tile p-6 shadow-sm">
        <div className="w-11 h-11 mx-auto mb-3 ad-cut-tile bg-[#FFF0F5] border border-[#E5BCCB] flex items-center justify-center text-[#8E184B]">
          <Lock className="w-5 h-5" />
        </div>

        <p className="text-[11px] font-extrabold text-[#8E184B] text-center tracking-[0.04em]">
          {title}
        </p>
        <h2 className="font-display-ar text-[20px] font-extrabold text-[#360D21] text-center mt-0.5">
          بياناتكِ محمية ومشفّرة محلياً
        </h2>
        <p className="text-[12px] text-[#5E364A] text-center mt-1.5 leading-relaxed">
          أدخلي رمز القفل لفتح مسودتكِ وسجلّكِ. الرمز لا يُحفظ على الجهاز ولا يُرسل لأي جهة.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="relative">
            <input
              type={showCode ? 'text' : 'password'}
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (error) setError(null);
              }}
              placeholder="رمز القفل"
              autoComplete="current-password"
              autoFocus
              disabled={busy}
              className="w-full min-h-[44px] pr-3.5 pl-10 bg-[#FFF8FB] border border-[#E5BCCB] ad-cut-tile text-[14px] font-bold text-[#360D21] placeholder:text-[#8E6A7C] focus:outline-none focus:border-[#C2185B]"
            />
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              aria-label={showCode ? 'إخفاء الرمز' : 'إظهار الرمز'}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 text-[#6E4457] cursor-pointer"
            >
              {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && (
            <p role="alert" className="text-[11.5px] font-bold text-[#9F1239] bg-[#FFF1F2] border border-[#FECDD3] px-3 py-2 ad-cut-tile">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || passcode.trim().length === 0}
            className="w-full min-h-[44px] bg-[#C2185B] hover:bg-[#A3154D] disabled:opacity-50 text-white text-[13px] font-extrabold ad-cut-tile inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Unlock className="w-4 h-4" />
            <span>{busy ? 'جارٍ فك التشفير…' : 'فتح الخريطة'}</span>
          </button>
        </form>

        <div className="mt-4 pt-3.5 border-t border-[#F0D7E1] flex flex-col gap-2">
          <button
            type="button"
            onClick={onEnterIncognito}
            className="w-full min-h-[40px] px-3 bg-[#FFF8FB] border border-[#E5BCCB] text-[#360D21] text-[12px] font-extrabold ad-cut-tile inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShieldOff className="w-3.5 h-3.5 text-[#8E184B]" />
            <span>الدخول بجلسة بلا أثر (دون فتح السجل)</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="w-full min-h-[38px] px-3 bg-white border border-[#E8C5D2] text-[#5E364A] text-[12px] font-bold ad-cut-tile cursor-pointer"
          >
            خروج سريع للمجلة
          </button>

          {!confirmWipe ? (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="text-[11px] font-bold text-[#6E4457] underline underline-offset-4 mt-1 cursor-pointer"
            >
              نسيتِ الرمز؟ محو البيانات المشفّرة
            </button>
          ) : (
            <div className="mt-1 p-3 bg-[#FFF1F2] border border-[#FECDD3] ad-cut-tile space-y-2 text-center">
              <p className="text-[11px] font-bold text-[#9F1239]">
                سيُحذف السجل والمسودة المشفّران نهائياً من هذا الجهاز ولا يمكن استرجاعهما دون نسخة احتياطية.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onWipeEncrypted}
                  className="flex-1 min-h-[36px] bg-[#9F1239] text-white text-[11.5px] font-extrabold ad-cut-tile cursor-pointer"
                >
                  تأكيد المحو
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmWipe(false)}
                  className="flex-1 min-h-[36px] bg-white border border-[#E5BCCB] text-[#360D21] text-[11.5px] font-bold ad-cut-tile cursor-pointer"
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
}

interface ProtocolPrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  incognitoMode: boolean;
  onToggleIncognito: (next: boolean) => void;
  vaultEnabled: boolean;
  vaultUnlocked: boolean;
  draft: ProtocolDraftState;
  history: SavedProtocolRecord[];
  onEnableOrChangeVault: (passcode: string) => Promise<void>;
  onDisableVault: () => void;
  onLockNow: () => void;
  onRestorePayload: (payload: ProtocolVaultPayload) => Promise<void>;
  onWipeAll: () => void;
}

export function ProtocolPrivacyModal({
  isOpen,
  onClose,
  incognitoMode,
  onToggleIncognito,
  vaultEnabled,
  vaultUnlocked,
  draft,
  history,
  onEnableOrChangeVault,
  onDisableVault,
  onLockNow,
  onRestorePayload,
  onWipeAll,
}: ProtocolPrivacyModalProps) {
  const cryptoSupported = isWebCryptoAvailable();
  const [newCode, setNewCode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [showChangeForm, setShowChangeForm] = useState(false);
  const [backupCode, setBackupCode] = useState('');
  const [pendingImportText, setPendingImportText] = useState<string | null>(null);
  const [importCode, setImportCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const showError = (text: string) => setFeedback({ kind: 'err', text });
  const showOk = (text: string) => setFeedback({ kind: 'ok', text });

  const handleSavePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validatePasscode(newCode);
    if (err) {
      showError(err);
      return;
    }
    if (newCode.trim() !== confirmCode.trim()) {
      showError('الرمزان غير متطابقين.');
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await onEnableOrChangeVault(newCode);
      setNewCode('');
      setConfirmCode('');
      setShowChangeForm(false);
      showOk(
        vaultEnabled
          ? 'تم تحديث رمز القفل وإعادة تشفير بياناتكِ محلياً.'
          : 'تم تفعيل القفل وتشفير المسودة والسجل محلياً مع مسح النسخة النصية.'
      );
    } catch {
      showError('تعذّر تفعيل التشفير على هذا المتصفح.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportBackup = async () => {
    const err = validatePasscode(backupCode);
    if (err) {
      showError(err);
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const json = await createEncryptedBackupJson(
        {
          schemaVersion: 1,
          protocolId: 'closed-door-v3',
          draft,
          history,
        },
        backupCode
      );
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `albab-almughlaq-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupCode('');
      showOk('تم تنزيل النسخة الاحتياطية المشفّرة بنجاح.');
    } catch {
      showError('تعذّر إنشاء النسخة الاحتياطية.');
    } finally {
      setBusy(false);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showError('حجم الملف كبير جداً.');
      return;
    }
    try {
      const text = await file.text();
      setPendingImportText(text);
      setImportCode('');
      setFeedback(null);
    } catch {
      showError('تعذّرت قراءة الملف.');
    }
  };

  const handleConfirmImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingImportText) return;
    const err = validatePasscode(importCode);
    if (err) {
      showError(err);
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const payload = await restoreEncryptedBackupJson(pendingImportText, importCode);
      await onRestorePayload(payload);
      setPendingImportText(null);
      setImportCode('');
      showOk('تمت استعادة بياناتكِ المشفّرة بنجاح.');
    } catch (errObj) {
      if (errObj instanceof ProtocolVaultError && errObj.code === 'INVALID_PASSCODE') {
        showError('كلمة مرور النسخة الاحتياطية غير صحيحة.');
      } else {
        showError('الملف غير صالح أو تالف.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="الخصوصية والأمان"
      className="fixed inset-0 z-[115] bg-[#360D21]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md max-h-[88dvh] overflow-y-auto bg-[#FFF8FB] border-t sm:border border-[#E5BCCB] sm:ad-cut-tile p-4 sm:p-5 text-[#360D21] space-y-4"
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EED3DF]">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#C2185B]" />
            <h2 className="font-display-ar text-[16px] font-extrabold">
              الخصوصية والتشفير المحلي
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-[34px] min-h-[34px] ad-cut-tile border border-[#E5BCCB] bg-white inline-flex items-center justify-center cursor-pointer text-[#5E364A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {feedback && (
          <div
            role={feedback.kind === 'err' ? 'alert' : 'status'}
            className={`px-3 py-2 ad-cut-tile text-[11.5px] font-bold border flex items-center gap-2 ${
              feedback.kind === 'ok'
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                : 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
            }`}
          >
            {feedback.kind === 'ok' && <Check className="w-3.5 h-3.5 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* 1. Incognito Mode */}
        <section className="bg-white border border-[#E8C5D2] ad-cut-tile p-3.5 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-[13px] font-extrabold text-[#360D21]">
                جلسة بلا أثر
              </h3>
              <p className="text-[11.5px] text-[#5E364A] leading-relaxed mt-0.5">
                لا يُكتب أي شيء في ذاكرة المتصفح أثناء التصفح. عند الخروج تُمسح الجلسة تلقائياً.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={incognitoMode}
              onClick={() => {
                onToggleIncognito(!incognitoMode);
                showOk(
                  !incognitoMode
                    ? 'تم تفعيل وضع «جلسة بلا أثر». لن تُحفظ أي تعديلات على الجهاز.'
                    : 'تم إيقاف وضع «جلسة بلا أثر».'
                );
              }}
              className={`shrink-0 min-h-[34px] px-3 ad-cut-tile text-[11.5px] font-extrabold border cursor-pointer transition-colors ${
                incognitoMode
                  ? 'bg-[#C2185B] text-white border-[#C2185B]'
                  : 'bg-[#FFF8FB] text-[#5E364A] border-[#E5BCCB]'
              }`}
            >
              {incognitoMode ? 'مفعّل' : 'تفعيل'}
            </button>
          </div>
        </section>

        {/* 2. Local AES-GCM Encryption Lock */}
        <section className="bg-white border border-[#E8C5D2] ad-cut-tile p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#8E184B]" />
              <h3 className="text-[13px] font-extrabold text-[#360D21]">
                رمز قفل وتشفير الجهاز (AES-GCM)
              </h3>
            </div>
            {vaultEnabled && (
              <span className="text-[10.5px] font-extrabold px-2 py-0.5 bg-[#FFF0F5] text-[#8E184B] border border-[#E5BCCB]">
                مشفّر
              </span>
            )}
          </div>
          <p className="text-[11.5px] text-[#5E364A] leading-relaxed">
            {vaultEnabled
              ? 'بياناتكِ مخزّنة بشكل مشفّر محلياً، وتُقفل تلقائياً بعد ٥ دقائق من الخمول أو عند مغادرة التبويب.'
              : 'أضيفي رمز قفل اختيارياً لتشفير المسودة والسجل داخل المتصفح ومسح النسخة النصية الصريحة. الرمز لا يُحفظ أبداً.'}
          </p>

          {!cryptoSupported ? (
            <p className="text-[11px] font-bold text-[#9F1239]">
              ميزة التشفير المحلي غير متوفرة في سياق المتصفح الحالي.
            </p>
          ) : incognitoMode && !vaultEnabled ? (
            <p className="text-[11px] font-bold text-[#6E4457]">
              أوقفي وضع «بلا أثر» أولاً إذا أردتِ حفظ نسخة مشفّرة على الجهاز.
            </p>
          ) : vaultEnabled && vaultUnlocked && !showChangeForm ? (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onLockNow();
                  onClose();
                }}
                className="flex-1 min-h-[38px] px-3 bg-[#8E184B] text-white text-[11.5px] font-extrabold ad-cut-tile inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>قفل الآن</span>
              </button>
              <button
                type="button"
                onClick={() => setShowChangeForm(true)}
                className="flex-1 min-h-[38px] px-3 bg-[#FFF8FB] border border-[#E5BCCB] text-[#360D21] text-[11.5px] font-extrabold ad-cut-tile cursor-pointer"
              >
                تغيير الرمز
              </button>
              <button
                type="button"
                onClick={() => {
                  onDisableVault();
                  showOk('تم إلغاء القفل وإرجاع الحفظ المحلي العادي.');
                }}
                className="w-full min-h-[34px] px-3 bg-white border border-[#E8C5D2] text-[#6E4457] text-[11px] font-bold ad-cut-tile cursor-pointer"
              >
                إلغاء القفل (حفظ بدون رمز)
              </button>
            </div>
          ) : (!vaultEnabled || showChangeForm) ? (
            <form onSubmit={handleSavePasscode} className="space-y-2 pt-1">
              <input
                type="password"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="رمز قفل جديد (٤ خانات فأكثر)"
                autoComplete="new-password"
                disabled={busy}
                className="w-full min-h-[40px] px-3 bg-[#FFF8FB] border border-[#E5BCCB] ad-cut-tile text-[12.5px] font-bold focus:outline-none focus:border-[#C2185B]"
              />
              <input
                type="password"
                value={confirmCode}
                onChange={(e) => setConfirmCode(e.target.value)}
                placeholder="تأكيد الرمز"
                autoComplete="new-password"
                disabled={busy}
                className="w-full min-h-[40px] px-3 bg-[#FFF8FB] border border-[#E5BCCB] ad-cut-tile text-[12.5px] font-bold focus:outline-none focus:border-[#C2185B]"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 min-h-[38px] px-3 bg-[#C2185B] text-white text-[12px] font-extrabold ad-cut-tile cursor-pointer disabled:opacity-50"
                >
                  {busy ? 'جارٍ التشفير…' : vaultEnabled ? 'حفظ الرمز الجديد' : 'تفعيل التشفير'}
                </button>
                {showChangeForm && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowChangeForm(false);
                      setNewCode('');
                      setConfirmCode('');
                    }}
                    className="min-h-[38px] px-3 bg-white border border-[#E5BCCB] text-[#5E364A] text-[12px] font-bold ad-cut-tile cursor-pointer"
                  >
                    إلغاء
                  </button>
                )}
              </div>
            </form>
          ) : null}
        </section>

        {/* 3. Encrypted Backup & Restore */}
        {cryptoSupported && (
          <section className="bg-white border border-[#E8C5D2] ad-cut-tile p-3.5 space-y-2.5">
            <h3 className="text-[13px] font-extrabold text-[#360D21]">
              نسخ احتياطي واستعادة مشفّران
            </h3>
            <p className="text-[11.5px] text-[#5E364A] leading-relaxed">
              احفظي ملفاً مشفّراً بكلمة مرور تختارينها لنقل سجلّكِ أو حمايته من مسح المتصفح.
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                value={backupCode}
                onChange={(e) => setBackupCode(e.target.value)}
                placeholder="كلمة مرور للملف (٤+ خانات)"
                autoComplete="new-password"
                disabled={busy}
                className="flex-1 min-h-[38px] px-3 bg-[#FFF8FB] border border-[#E5BCCB] ad-cut-tile text-[12px] font-bold focus:outline-none focus:border-[#C2185B]"
              />
              <button
                type="button"
                onClick={handleExportBackup}
                disabled={busy}
                className="shrink-0 min-h-[38px] px-3 bg-[#FFF0F5] border border-[#DFAAC0] text-[#8E184B] text-[11.5px] font-extrabold ad-cut-tile inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تصدير</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileSelected}
              className="hidden"
            />

            {!pendingImportText ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
                className="w-full min-h-[38px] px-3 bg-[#FFF8FB] border border-[#E5BCCB] text-[#360D21] text-[11.5px] font-extrabold ad-cut-tile inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#8E184B]" />
                <span>استيراد نسخة احتياطية مشفّرة</span>
              </button>
            ) : (
              <form onSubmit={handleConfirmImport} className="p-2.5 bg-[#FFF8FB] border border-[#DFAAC0] ad-cut-tile space-y-2">
                <p className="text-[11px] font-bold text-[#360D21]">
                  أدخلي كلمة مرور الملف لفك تشفيره واستعادته:
                </p>
                <input
                  type="password"
                  value={importCode}
                  onChange={(e) => setImportCode(e.target.value)}
                  placeholder="كلمة مرور النسخة"
                  autoFocus
                  disabled={busy}
                  className="w-full min-h-[36px] px-3 bg-white border border-[#E5BCCB] ad-cut-tile text-[12px] font-bold focus:outline-none focus:border-[#C2185B]"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="flex-1 min-h-[36px] bg-[#C2185B] text-white text-[11.5px] font-extrabold ad-cut-tile cursor-pointer disabled:opacity-50"
                  >
                    {busy ? 'جارٍ الاستعادة…' : 'استعادة'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingImportText(null);
                      setImportCode('');
                    }}
                    className="min-h-[36px] px-3 bg-white border border-[#E5BCCB] text-[#5E364A] text-[11.5px] font-bold ad-cut-tile cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {/* 4. Quick shortcut hint + Full Wipe */}
        <section className="flex flex-col gap-2 pt-1">
          <p className="text-[11px] text-[#6E4457] text-center">
            اختصار سريع: اضغطي <kbd className="px-1.5 py-0.5 bg-white border border-[#E5BCCB] text-[10px] font-bold">Esc</kbd> للإخفاء، ومرتين للخروج الفوري للمجلة.
          </p>
          {!confirmWipe ? (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="w-full min-h-[38px] px-3 bg-white border border-[#FECDD3] text-[#9F1239] text-[11.5px] font-extrabold ad-cut-tile inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>محو كل بيانات الملحق من هذا الجهاز</span>
            </button>
          ) : (
            <div className="p-3 bg-[#FFF1F2] border border-[#FECDD3] ad-cut-tile space-y-2 text-center">
              <p className="text-[11px] font-bold text-[#9F1239]">
                سيتم مسح المسودة والسجل والقفل المشفّر نهائياً. هل أنتِ متأكدة؟
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onWipeAll();
                    setConfirmWipe(false);
                    onClose();
                  }}
                  className="flex-1 min-h-[36px] bg-[#9F1239] text-white text-[11.5px] font-extrabold ad-cut-tile cursor-pointer"
                >
                  نعم، امسح الكل
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmWipe(false)}
                  className="flex-1 min-h-[36px] bg-white border border-[#E5BCCB] text-[#360D21] text-[11.5px] font-bold ad-cut-tile cursor-pointer"
                >
                  تراجع
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
