import '../test/setupDom';
import test from 'node:test';
import assert from 'node:assert/strict';
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { GAME_MODES, GAME_REALMS } from '../data/gameData';
import type { EveningThreadRecommendation } from '../data/interactiveModes';
import { createSampleRealms } from '../test/fixtures';
import {
  createInitialProgress,
  getQuestionReactionKey,
  getRealmProgress,
  getSetProgress,
  recordCardDraw,
} from '../game/engine';

const SAMPLE_REALMS = createSampleRealms();
import { createInitialCloudSyncState } from '../utils/cloudCrypto';
import { resetLocalVaultSecurityStateForTests } from '../utils/security';
import { RoseModalShell } from './SharedUI';
import { RoleOnboardingScreen } from './RoleOnboardingScreen';
import { ProfileSettingsModal } from './profile/ProfileSettingsModal';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';
import { PinSetupModal, PrivacyLockScreen } from './PrivacyLockOverlay';
import { ChatRoomScreen } from './ChatRoomScreen';
import { InteractiveModeScreen } from './InteractiveModeScreen';
import { QuestionScreen } from './QuestionScreen';
import { CompletionScreen } from './CompletionScreen';
import { RealmsScreen } from './RealmsScreen';
import { PartnerConnectionBadge } from './PartnerConnectionBadge';
import { PartnerSyncModal } from './PartnerSyncModal';
import { RealmLevelSheetModal } from './realms/RealmsModals';
import { ModesScreen } from './ModesScreen';
import { MagazineScreen } from './MagazineScreen';
import { LogScreen } from './LogScreen';
import { ProfileScreen } from './ProfileScreen';
import {
  AWAKENING_RITUALS,
  DESIRE_COMPASS_ITEMS,
  SHACKLE_BREAKERS,
  buildDesireBlueprint,
  generateCustomAwakeningScene,
  getAwakeningMomentum,
} from '../data/magazineTransformation';
import {
  LIVE_NIGHT_SESSIONS,
  SOMATIC_BODY_ZONES,
  createInitialInteractiveLabState,
  synthesizeDesireMirror,
} from '../data/magazineInteractiveLab';
import { SPECIAL_DOSSIERS } from '../data/magazineEnrichments';
import {
  AWAKENING_MINI_SERIES,
  DOSSIER_CATEGORY_MAP,
  EXTRA_SPECIAL_DOSSIERS,
  MARITAL_CONFESSIONS,
  WHISPER_VAULT,
} from '../data/magazineLibraryPlus';
import App from '../App';

test.afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.sessionStorage.clear();
  resetLocalVaultSecurityStateForTests();
});

test('RoseModalShell enforces dialog ARIA semantics, traps Tab focus, and restores focus on close', async () => {
  function ModalTestHarness() {
    const [open, setOpen] = useState(false);
    return (
      <div>
        <button type="button" onClick={() => setOpen(true)}>
          فتح النافذة
        </button>
        <RoseModalShell
          isOpen={open}
          onClose={() => setOpen(false)}
          ariaLabel="نافذة اختبار"
          motionEnabled={false}
        >
          <div>
            <button type="button">زر أول</button>
            <button type="button" onClick={() => setOpen(false)}>
              إغلاق
            </button>
          </div>
        </RoseModalShell>
      </div>
    );
  }

  render(<ModalTestHarness />);
  const triggerBtn = screen.getByRole('button', { name: 'فتح النافذة' });
  triggerBtn.focus();
  assert.ok(document.activeElement === triggerBtn);

  fireEvent.click(triggerBtn);
  const dialog = screen.getByRole('dialog', { name: 'نافذة اختبار' });
  assert.equal(dialog.getAttribute('aria-modal'), 'true');

  const firstBtn = screen.getByRole('button', { name: 'زر أول' });
  const closeBtn = screen.getByRole('button', { name: 'إغلاق' });

  await waitFor(() => {
    assert.ok(document.activeElement === firstBtn);
  });

  // Shift+Tab from first wraps to last
  fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
  assert.ok(document.activeElement === closeBtn);

  // Tab from last wraps back to first
  fireEvent.keyDown(window, { key: 'Tab', shiftKey: false });
  assert.ok(document.activeElement === firstBtn);

  // Closing restores focus back to triggerBtn
  fireEvent.click(closeBtn);
  await waitFor(() => {
    assert.equal(screen.queryByRole('dialog'), null);
    assert.ok(document.activeElement === triggerBtn);
  });
});

test('RoleOnboardingScreen selects role, customizes name, and requires two-step confirmation', () => {
  let confirmedRole: string | null = null;
  let confirmedName: string | null = null;
  let privacyOpened = false;

  render(
    <RoleOnboardingScreen
      motionEnabled={false}
      onOpenPrivacyPolicy={() => {
        privacyOpened = true;
      }}
      onConfirmRole={(role, name) => {
        confirmedRole = role;
        confirmedName = name;
      }}
    />
  );

  const submitDisabled = screen.getByRole('button', { name: /يُرجى تحديد النسخة أولاً/ });
  assert.equal((submitDisabled as HTMLButtonElement).disabled, true);

  fireEvent.click(screen.getByRole('radio', { name: /نسخة الزوجة/ }));
  const nameInput = screen.getByLabelText(/الاسم الظاهر/);
  fireEvent.change(nameInput, { target: { value: 'سارة' } });

  fireEvent.click(screen.getByRole('button', { name: /اعتماد نسخة الزوجة والمتابعة/ }));
  const finalConfirm = screen.getByRole('button', { name: 'تأكيد الاعتماد النهائي' });
  fireEvent.click(finalConfirm);

  assert.equal(confirmedRole, 'wife');
  assert.equal(confirmedName, 'سارة');

  fireEvent.click(screen.getByRole('button', { name: /سياسة الخصوصية/ }));
  assert.equal(privacyOpened, true);
});

test('ProfileSettingsModal enforces 4MB backup file size guard before reading file.text() and handles toggles', async () => {
  const settings = createInitialProgress('wife', true).settings;
  let toggledKey = '';

  render(
    <ProfileSettingsModal
      isOpen={true}
      isPinModalOpen={false}
      isHusband={false}
      roleLabel="نسخة الزوجة"
      targetRoleLabel="نسخة الزوج"
      targetSwitchRole="husband"
      hasNativeNearby={false}
      effectiveStatus="offline"
      settings={settings}
      pinEnabled={false}
      lockOnBackground={true}
      motionEnabled={false}
      onClose={() => {}}
      onToggleSetting={(key) => {
        toggledKey = key;
      }}
      onOpenPinSetup={() => {}}
      onToggleLockOnBackground={() => {}}
      onLockNow={() => {}}
      onResetAllProgress={() => {}}
      onExportBackup={async () => ({ answeredCount: 0, chatMessagesCount: 0 })}
      onImportBackup={async () => ({ answeredCount: 0, chatMessagesCount: 0 })}
    />
  );

  const soundSwitch = screen.getByRole('switch', { name: /المؤثرات الصوتية/ });
  fireEvent.click(soundSwitch);
  assert.equal(toggledKey, 'soundEnabled');

  fireEvent.click(screen.getByRole('tab', { name: 'النسخ والبيانات' }));

  // Export passphrase confirmation mismatch check
  fireEvent.click(screen.getByRole('button', { name: 'تصدير نسخة' }));
  fireEvent.change(screen.getByPlaceholderText(/كلمة مرور لحماية الملف/), {
    target: { value: 'secret12' },
  });
  fireEvent.change(screen.getByPlaceholderText('تأكيد كلمة المرور'), {
    target: { value: 'mismatch' },
  });
  assert.ok(screen.getByText(/كلمتا المرور غير متطابقتين بعد/));
  assert.equal(
    (screen.getByRole('button', { name: 'تشفير وتنزيل الملف' }) as HTMLButtonElement).disabled,
    true
  );

  fireEvent.click(screen.getByRole('button', { name: 'استعادة نسخة' }));
  const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
  assert.ok(fileInput);

  let textWasRead = false;
  const oversizedFile = new File(['x'], 'huge.layali.json', { type: 'application/json' });
  Object.defineProperty(oversizedFile, 'size', { value: 5 * 1024 * 1024 });
  oversizedFile.text = async () => {
    textWasRead = true;
    return '{}';
  };

  fireEvent.change(fileInput, { target: { files: [oversizedFile] } });

  const alert = screen.getByRole('alert');
  assert.ok(alert.textContent?.includes('يتجاوز الحد المسموح'));
  assert.equal(textWasRead, false);

  // Valid file triggers overwrite confirmation prompt before restoring
  const validFile = new File(['{"v":1}'], 'backup.layali.json', { type: 'application/json' });
  validFile.text = async () => '{"v":1}';
  fireEvent.change(fileInput, { target: { files: [validFile] } });
  await waitFor(() => {
    assert.ok(screen.getByText(/الملف: backup.layali.json/));
  });
  fireEvent.change(screen.getByPlaceholderText('كلمة مرور فك التشفير'), {
    target: { value: 'secret12' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'استعادة البيانات الآن' }));
  assert.ok(screen.getByRole('button', { name: 'تأكيد الاستعادة' }));
});

test('PinSetupModal & PrivacyLockScreen handle 4-digit PIN creation and lockout UI', async () => {
  let savedPin = '';
  render(
    <PinSetupModal
      isOpen={true}
      mode="create"
      role="wife"
      motionEnabled={false}
      verifyCurrentPin={() => true}
      onSaveNewPin={(pin) => {
        savedPin = pin;
      }}
      onDisablePin={() => {}}
      onClose={() => {}}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: 'رقم ١' }));
  fireEvent.click(screen.getByRole('button', { name: 'رقم ٢' }));
  fireEvent.click(screen.getByRole('button', { name: 'رقم ٣' }));
  fireEvent.click(screen.getByRole('button', { name: 'رقم ٤' }));

  await waitFor(() => {
    assert.ok(screen.getByText('تأكيد الرمز الجديد'));
  });

  fireEvent.click(screen.getByRole('button', { name: 'رقم ١' }));
  fireEvent.click(screen.getByRole('button', { name: 'رقم ٢' }));
  fireEvent.click(screen.getByRole('button', { name: 'رقم ٣' }));
  fireEvent.click(screen.getByRole('button', { name: 'رقم ٤' }));

  await waitFor(() => {
    assert.equal(savedPin, '1234');
  });

  cleanup();

  let wiped = false;
  render(
    <PrivacyLockScreen
      role="wife"
      playerName="سارة"
      lockoutRemainingMs={15_000}
      motionEnabled={false}
      onSubmitPin={() => ({ unlocked: false })}
      onForgotPinWipeAll={() => {
        wiped = true;
      }}
    />
  );
  assert.ok(screen.getByRole('alert').textContent?.includes('ثانية'));
  fireEvent.click(screen.getByRole('button', { name: /نسيتِ الرمز الشخصي/ }));
  fireEvent.click(screen.getByRole('button', { name: 'مسح وفتح القفل' }));
  assert.equal(wiped, true);
});

test('QuestionScreen & CompletionScreen run question answer -> Qissasa -> advance and replay confirmation', async () => {
  const realm = SAMPLE_REALMS[0];
  const set = realm.sets[0];
  let confirmedQId = '';
  let confirmedOpts: string[] = [];

  render(
    <QuestionScreen
      realm={realm}
      set={set}
      savedAnswers={{}}
      initialQuestionIndex={0}
      onConfirmAnswer={(qId, opts) => {
        confirmedQId = qId;
        confirmedOpts = opts;
      }}
      onCompleteSet={() => {}}
      onExitRound={() => {}}
      onSelectSound={() => {}}
      onConfirmSound={() => {}}
      motionEnabled={false}
    />
  );

  // Initially cannot confirm without selection -> shows status notice
  fireEvent.click(screen.getByRole('button', { name: /اعتماد الإجابة/ }));
  assert.ok(screen.getByRole('status').textContent?.includes('اختاري'));

  // Select first option and confirm
  const firstOpt = set.questions[0].options[0];
  fireEvent.click(screen.getByRole('button', { name: new RegExp(firstOpt.label) }));
  fireEvent.click(screen.getByRole('button', { name: /اعتماد الإجابة/ }));

  assert.equal(confirmedQId, set.questions[0].id);
  assert.deepEqual(confirmedOpts, [firstOpt.id]);

  // Qissasa floating mini-window dialog appears over the question; advance to next question
  const qissasaDialog = await screen.findByRole('dialog', {
    name: 'القصاصة الفنية التفسيرية',
  });
  assert.equal(qissasaDialog.getAttribute('aria-modal'), 'true');
  const nextBtn = await screen.findByRole('button', { name: /السؤال التالي/ });
  fireEvent.click(nextBtn);
  await waitFor(() => {
    assert.equal(
      screen.queryByRole('dialog', { name: 'القصاصة الفنية التفسيرية' }),
      null
    );
    assert.ok(screen.getByText(set.questions[1].prompt));
  });

  cleanup();

  // CompletionScreen renders summary stats and replay confirmation
  let replayed = false;
  const progress = createInitialProgress('wife', true);
  render(
    <CompletionScreen
      realm={realm}
      set={set}
      setSummary={getSetProgress(progress, set)}
      realmSummary={getRealmProgress(progress, realm)}
      nextSetInRealm={realm.sets[1]}
      onReplaySet={() => {
        replayed = true;
      }}
      onViewInLog={() => {}}
      onStartNextSet={() => {}}
      onBackToRealms={() => {}}
      motionEnabled={false}
    />
  );
  fireEvent.click(screen.getByRole('button', { name: /إعادة المستوى/ }));
  fireEvent.click(screen.getByRole('button', { name: 'تأكيد الإعادة' }));
  assert.equal(replayed, true);
});

test('PartnerSyncModal & InteractiveModeScreen & PrivacyPolicyModal render dialogs and pairing prompts safely', async () => {
  const progress = createInitialProgress('husband', true);
  let acceptedId = '';

  render(
    <PartnerSyncModal
      isOpen={true}
      progress={progress}
      busState={{
        status: 'waiting-peer',
        transportKind: null,
        peerDeviceId: null,
        peerName: null,
        peerRole: null,
        lastAckAt: null,
        errorMessage: null,
      }}
      nearbyPeers={[]}
      pendingPairingRequest={{
        endpointId: 'ep-99',
        label: 'هاتف الزوجة',
        authDigits: '4821',
      }}
      cloudState={createInitialCloudSyncState()}
      cloudStatus="signed-out"
      isOnline={true}
      onStartNearbyDiscovery={async () => {}}
      onPairNearbyPeer={async () => {}}
      onAcceptPairing={async (id) => {
        acceptedId = id;
      }}
      onRejectPairing={async () => {}}
      onManualSyncNow={async () => false}
      onDisconnect={async () => {}}
      onCloudSignIn={async () => {}}
      onCloudSignOut={async () => {}}
      onCreateCloudVault={async () => {}}
      onJoinCloudVault={async () => {}}
      onCloudSyncNow={async () => false}
      onUnlinkCloudVault={async () => {}}
      onClose={() => {}}
      motionEnabled={false}
    />
  );

  assert.ok(screen.getByRole('alertdialog'));
  assert.ok(screen.getByText('4821'));
  fireEvent.click(screen.getByRole('button', { name: 'تأكيد الاقتران' }));
  await waitFor(() => {
    assert.equal(acceptedId, 'ep-99');
  });

  cleanup();

  const cardsMode = GAME_MODES.find((m) => m.id === 'mode-cards')!;
  render(
    <InteractiveModeScreen
      mode={cardsMode}
      progress={createInitialProgress('wife', true)}
      motionEnabled={false}
      onBack={() => {}}
      onRecordCardDraw={() => {}}
      onToggleFavoriteCard={() => {}}
      onMarkTopicDiscussed={() => {}}
      onToggleFavoriteTopic={() => {}}
      onCompleteChallenge={() => {}}
      onCompleteSession={() => {}}
      onDiscussInChat={() => {}}
    />
  );
  await waitFor(() => {
    assert.ok(screen.getByText(cardsMode.title));
  });

  cleanup();

  render(<PrivacyPolicyModal isOpen={true} onClose={() => {}} motionEnabled={false} />);
  assert.ok(screen.getByRole('dialog', { name: 'سياسة الخصوصية والتشفير' }));
});

test('ChatRoomScreen sends message cleanly', () => {
  const progress = createInitialProgress('wife', true);
  const sent: string[] = [];

  render(
    <ChatRoomScreen
      progress={progress}
      messages={[]}
      nearbyStatus="idle"
      nearbyPeerName={null}
      cloudStatus="unlinked"
      isCloudLinked={false}
      isOnline={true}
      motionEnabled={false}
      onSendMessage={(txt) => sent.push(txt)}
      onClearChat={async () => 'cleared-local'}
      onOpenSyncModal={() => {}}
    />
  );

  const composer = screen.getByPlaceholderText(/اكتبي همسة أو رسالة/);
  fireEvent.change(composer, { target: { value: 'مساء الورد' } });
  fireEvent.click(screen.getByRole('button', { name: 'إرسال الرسالة' }));
  assert.deepEqual(sent, ['مساء الورد']);
});

test('End-to-End <App /> flow: role onboarding -> Home -> Modes -> Profile -> Log navigation', async () => {
  render(<App />);

  fireEvent.click(await screen.findByRole('radio', { name: /نسخة الزوجة/ }));
  fireEvent.click(screen.getByRole('button', { name: /اعتماد نسخة الزوجة والمتابعة/ }));
  fireEvent.click(screen.getByRole('button', { name: 'تأكيد الاعتماد النهائي' }));

  await waitFor(() => {
    assert.ok(screen.getByLabelText('الشاشة الرئيسية'));
  });

  const startBtn = screen.getByRole('button', { name: /ابدئي|استكشفي|الأنماط|استكمال/ });
  fireEvent.click(startBtn);

  await waitFor(() => {
    assert.ok(screen.getByLabelText('أنماط اللعبة'));
  });

  const profileTab = screen.getByRole('button', { name: /الملف|حسابي|الإعدادات/ });
  fireEvent.click(profileTab);

  await waitFor(() => {
    assert.ok(screen.getByLabelText(/ملف|الملف/));
  });

  // Clear BottomNavDock 220ms rapid-tap guard before switching to Log tab
  await new Promise((r) => setTimeout(r, 240));
  const logTab = screen.getByRole('button', { name: /السجل/ });
  fireEvent.click(logTab);

  await waitFor(() => {
    assert.ok(screen.getByText(GAME_REALMS[0].title));
  });
});

test('ChatRoomScreen guards unsent draft when tapping quick whisper', () => {
  const progress = createInitialProgress('husband', true);
  let draftValue = 'مسودة خاصة';

  const { rerender } = render(
    <ChatRoomScreen
      progress={progress}
      messages={[]}
      nearbyStatus="idle"
      nearbyPeerName={null}
      cloudStatus="unlinked"
      isCloudLinked={false}
      isOnline={true}
      draftValue={draftValue}
      onDraftChange={(next) => {
        draftValue = next;
      }}
      contextWhispers={['همسة اختبار سريعة']}
      motionEnabled={false}
      onSendMessage={() => {}}
      onClearChat={async () => 'cleared-local'}
      onOpenSyncModal={() => {}}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: /همسة اختبار سريعة/ }));
  assert.ok(screen.getByText(/توجد مسودة حالية في صندوق الكتابة/));

  fireEvent.click(screen.getByRole('button', { name: 'إضافة للنص' }));
  rerender(
    <ChatRoomScreen
      progress={progress}
      messages={[]}
      nearbyStatus="idle"
      nearbyPeerName={null}
      cloudStatus="unlinked"
      isCloudLinked={false}
      isOnline={true}
      draftValue={draftValue}
      onDraftChange={(next) => {
        draftValue = next;
      }}
      contextWhispers={['همسة اختبار سريعة']}
      motionEnabled={false}
      onSendMessage={() => {}}
      onClearChat={async () => 'cleared-local'}
      onOpenSyncModal={() => {}}
    />
  );
  assert.equal(draftValue, 'مسودة خاصة همسة اختبار سريعة');
});

test('InteractiveModeScreen supports 0-action session confirm guard and card Prev/Shuffle controls', async () => {
  const cardsMode = GAME_MODES.find((m) => m.id === 'mode-cards')!;
  let completedSessions = 0;

  render(
    <InteractiveModeScreen
      mode={cardsMode}
      progress={createInitialProgress('wife', true)}
      motionEnabled={false}
      onBack={() => {}}
      onRecordCardDraw={() => {}}
      onToggleFavoriteCard={() => {}}
      onMarkTopicDiscussed={() => {}}
      onToggleFavoriteTopic={() => {}}
      onCompleteChallenge={() => {}}
      onCompleteSession={() => {
        completedSessions += 1;
      }}
      onDiscussInChat={() => {}}
    />
  );

  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'البطاقة السابقة' }));
  });

  // Tapping توثيق جولة with 0 session actions asks for confirmation first
  fireEvent.click(screen.getByRole('button', { name: /توثيق جولة/ }));
  const confirmBtn = screen.getByRole('button', { name: 'توثيق جولة سريعة' });
  fireEvent.click(confirmBtn);
  assert.equal(completedSessions, 1);
});

test('RealmLevelSheetModal supports 1-tap resume on in-progress set and secondary options trigger', () => {
  const realm = SAMPLE_REALMS[0];
  const set = realm.sets[0];
  const progress = createInitialProgress('wife', true);
  progress.answersBySet[set.id] = {
    [set.questions[0].id]: [set.questions[0].options[0].id],
  };

  let resumedSetId = '';
  let optionsOpenedSetId = '';

  render(
    <RealmLevelSheetModal
      isOpen={true}
      onClose={() => {}}
      activeRealm={realm}
      viewProgress={progress}
      isHusband={false}
      updatedSetIds={[]}
      motionEnabled={false}
      runLocked={(fn) => fn()}
      onSelectLevel={(_r, sId) => {
        resumedSetId = sId;
      }}
      onOpenEmptyPartnerSet={() => {}}
      onOpenCompletedSet={() => {}}
      onOpenInProgressSet={(notice) => {
        optionsOpenedSetId = notice.set.id;
      }}
    />
  );

  // Secondary options trigger opens in-progress modal
  fireEvent.click(screen.getByRole('button', { name: `خيارات ${set.title}` }));
  assert.equal(optionsOpenedSetId, set.id);

  // Primary row button resumes directly in 1 tap
  const primaryResumeBtn = screen
    .getAllByRole('button', { name: new RegExp(set.title) })
    .find((btn) => !btn.getAttribute('aria-label')?.startsWith('خيارات '));
  assert.ok(primaryResumeBtn);
  fireEvent.click(primaryResumeBtn);
  assert.equal(resumedSetId, set.id);
});

test('LogScreen search filters realms cleanly', async () => {
  const progress = createInitialProgress('wife', true);
  const firstRealm = SAMPLE_REALMS[0];
  const secondRealm = SAMPLE_REALMS[1];
  progress.answersBySet[firstRealm.sets[0].id] = {
    [firstRealm.sets[0].questions[0].id]: [firstRealm.sets[0].questions[0].options[0].id],
  };

  render(
    <LogScreen
      realms={SAMPLE_REALMS}
      modes={GAME_MODES}
      progress={progress}
      onResetSet={() => {}}
      motionEnabled={false}
    />
  );

  const searchInput = screen.getByRole('searchbox', { name: 'بحث في سجل الأسئلة' });
  fireEvent.change(searchInput, { target: { value: secondRealm.title } });

  await waitFor(() => {
    assert.ok(screen.getByText(secondRealm.title));
  });
});

test('ProfileScreen renders D3 realm progression curve and understanding cluster/boldness charts', () => {
  const progress = createInitialProgress('wife', true);
  const firstRealm = SAMPLE_REALMS[0];
  const secondRealm = SAMPLE_REALMS[1];
  const firstSet = firstRealm.sets[0];
  const firstQ = firstSet.questions[0];

  progress.answersBySet[firstSet.id] = {
    [firstQ.id]: [firstQ.options[0].id],
  };
  progress.questionReactions = {
    [getQuestionReactionKey(firstSet.id, firstQ.id)]: {
      reaction: 'close-to-heart',
      updatedAt: 1000,
    },
  };

  render(
    <ProfileScreen
      modes={GAME_MODES}
      realms={SAMPLE_REALMS}
      progress={progress}
      pinEnabled={false}
      lockOnBackground={true}
      isSettingsOpen={false}
      onOpenSettings={() => {}}
      onCloseSettings={() => {}}
      onUpdateName={() => {}}
      onToggleSetting={() => {}}
      onOpenPinSetup={() => {}}
      onToggleLockOnBackground={() => {}}
      onLockNow={() => {}}
      onResetAllProgress={() => {}}
      motionEnabled={false}
    />
  );

  // D3 chart region and curve SVG are present
  assert.ok(
    screen.getByRole('region', { name: 'رسوم تطور التفاهم والتقدم عبر العوالم' })
  );
  assert.ok(screen.getByRole('img', { name: /رسم بياني لمنحنى التقدّم عبر/ }));
  assert.ok(screen.getByText(new RegExp(firstRealm.title)));
  assert.ok(screen.getByText(/قريب للقلب/));

  // Stepper advances inspected realm to secondRealm
  fireEvent.click(screen.getByRole('button', { name: 'العالم التالي في الرسم البياني' }));
  assert.ok(screen.getByText(new RegExp(secondRealm.title)));

  // Switch chart breakdown tab from clusters to 5 pulses
  fireEvent.click(screen.getByRole('tab', { name: 'النبضات الخمس' }));
  assert.ok(screen.getByRole('tabpanel', { name: 'تدرّج الجرأة' }));
  assert.ok(screen.getByText('إذابة الكوابح'));
});

test('Husband Prediction Challenge: predicts partner pick -> Qissasa alignment comparison -> direct reveal bypass', async () => {
  const realm = SAMPLE_REALMS[0];
  const set = realm.sets[0];
  const q1 = set.questions[0];
  const q2 = set.questions[1];
  const partnerAnswers = {
    [q1.id]: [q1.options[0].id],
    [q2.id]: [q2.options[1].id],
  };

  const savedPredictions: Record<string, string[]> = {};
  function PredictionHarness() {
    const [partnerPredictions, setPartnerPredictions] = useState<
      Record<string, { guessedOptionIds: string[]; updatedAt: number }>
    >({});
    return (
      <QuestionScreen
        realm={realm}
        set={set}
        savedAnswers={partnerAnswers}
        initialQuestionIndex={0}
        partnerView={{
          partnerName: 'مريم',
          partnerAnswers,
          partnerPredictions,
          onSetPartnerPrediction: (questionId, guessedOptionIds) => {
            savedPredictions[questionId] = guessedOptionIds;
            const key = getQuestionReactionKey(set.id, questionId);
            setPartnerPredictions((prev) => ({
              ...prev,
              [key]: { guessedOptionIds, updatedAt: Date.now() },
            }));
          },
        }}
        onConfirmAnswer={() => {}}
        onCompleteSet={() => {}}
        onExitRound={() => {}}
        onSelectSound={() => {}}
        onConfirmSound={() => {}}
        motionEnabled={false}
      />
    );
  }
  render(<PredictionHarness />);

  // Prediction challenge prompt is active initially on Q1
  assert.ok(screen.getAllByText(/تحدي التوقّع/).length >= 1);
  assert.ok(screen.getAllByText(/خمّن اختيار مريم/).length >= 1);

  // Guess exact matching option and reveal
  fireEvent.click(screen.getByRole('button', { name: new RegExp(q1.options[0].label) }));
  fireEvent.click(screen.getByRole('button', { name: /تثبيت التوقّع وكشف اختيارها/ }));

  assert.deepEqual(savedPredictions[q1.id], [q1.options[0].id]);

  // Qissasa opens with exact match alignment label
  await waitFor(() => {
    assert.ok(screen.getAllByText(/تطابق تام/).length >= 1);
  });

  // Advance to Q2 and verify 1-tap direct reveal bypass works without saving a prediction
  fireEvent.click(screen.getByRole('button', { name: /السؤال التالي/ }));
  await waitFor(() => {
    assert.ok(screen.getByText(q2.prompt));
  });
  fireEvent.click(screen.getByRole('button', { name: /كشف مباشر/ }));
  await waitFor(() => {
    assert.ok(screen.getAllByText(/اختيار مريم/).length >= 1);
  });
  assert.equal(savedPredictions[q2.id], undefined);
});

test('Item 4 UI: InteractiveModeScreen & CompletionScreen render Evening Thread bridge and unique card progress', async () => {
  const cardsMode = GAME_MODES.find((m) => m.id === 'mode-cards')!;
  let progress = createInitialProgress('wife', true);
  progress = recordCardDraw(progress, 'card-g-1', 100);
  progress = recordCardDraw(progress, 'card-g-1', 110);

  const thread: EveningThreadRecommendation = {
    id: 'thread-dialogue-topic-1',
    modeId: 'mode-dialogue',
    itemId: 'topic-1',
    title: 'محور مقترح للأمسية',
    badge: 'حوار · دفء',
    reason: 'خيط مترابط مع تفاعلكما.',
    accentHex: '#9C1A52',
  };
  let openedThreadId: string | null = null;

  render(
    <InteractiveModeScreen
      mode={cardsMode}
      progress={progress}
      eveningThread={thread}
      onOpenEveningThread={(t) => {
        openedThreadId = t.id;
      }}
      motionEnabled={false}
      onBack={() => {}}
      onRecordCardDraw={() => {}}
      onToggleFavoriteCard={() => {}}
      onMarkTopicDiscussed={() => {}}
      onToggleFavoriteTopic={() => {}}
      onCompleteChallenge={() => {}}
      onCompleteSession={() => {}}
      onDiscussInChat={() => {}}
    />
  );

  await waitFor(() => {
    assert.ok(screen.getByText(/١ من ٣٠ مسحوبة/));
  });
  assert.ok(screen.getByText('محور مقترح للأمسية'));
  fireEvent.click(screen.getByRole('button', { name: /انتقال الآن/ }));
  assert.equal(openedThreadId, thread.id);

  cleanup();

  const realm = SAMPLE_REALMS[0];
  const set = realm.sets[0];
  let completionThreadOpened = false;
  render(
    <CompletionScreen
      realm={realm}
      set={set}
      setSummary={getSetProgress(progress, set)}
      realmSummary={getRealmProgress(progress, realm)}
      nextSetInRealm={realm.sets[1]}
      predictionStats={{ total: 3, exact: 2, partial: 1, discovery: 0 }}
      eveningThread={thread}
      onOpenEveningThread={() => {
        completionThreadOpened = true;
      }}
      onReplaySet={() => {}}
      onViewInLog={() => {}}
      onStartNextSet={() => {}}
      onBackToRealms={() => {}}
      motionEnabled={false}
    />
  );

  assert.ok(screen.getByText(/مقياس القرب في هذا العالم/));
  assert.ok(screen.getByText(/٢ تطابق · ١ تقارب · ٠ اكتشاف/));
  fireEvent.click(screen.getByRole('button', { name: /انتقال الآن/ }));
  assert.equal(completionThreadOpened, true);
});

test('ChatRoomScreen attaches image and file, rejects dangerous files, and renders media messages', async () => {
  const progress = createInitialProgress('wife', true);
  const sentPayloads: Array<{ text: string; kind?: string }> = [];
  const sampleImgB64 = Buffer.from('img-binary').toString('base64');
  const sampleAudioB64 = Buffer.from('audio-binary').toString('base64');
  const samplePdfB64 = Buffer.from('%PDF-1.4').toString('base64');

  render(
    <ChatRoomScreen
      progress={progress}
      messages={[
        {
          id: 'msg_media_img_1',
          senderRole: 'husband',
          senderName: 'كريم',
          senderDeviceId: 'dev_h',
          text: '📷 صورة: sunset.png',
          media: {
            kind: 'image',
            name: 'sunset.png',
            mimeType: 'image/png',
            sizeBytes: 120,
            dataUrl: `data:image/png;base64,${sampleImgB64}`,
          },
          createdAt: Date.now() - 2000,
          deliveredVia: 'cloud',
          pendingNearbyAck: false,
          pendingCloudUpload: false,
        },
        {
          id: 'msg_media_aud_1',
          senderRole: 'wife',
          senderName: 'سارة',
          senderDeviceId: 'dev_w',
          text: '🎤 رسالة صوتية (٠٠:١٥)',
          media: {
            kind: 'audio',
            name: 'voice.webm',
            mimeType: 'audio/webm',
            sizeBytes: 220,
            durationSec: 15,
            dataUrl: `data:audio/webm;base64,${sampleAudioB64}`,
          },
          createdAt: Date.now() - 1000,
          deliveredVia: 'cloud',
          pendingNearbyAck: false,
          pendingCloudUpload: false,
        },
        {
          id: 'msg_media_file_1',
          senderRole: 'husband',
          senderName: 'كريم',
          senderDeviceId: 'dev_h',
          text: '📎 ملف: notes.pdf',
          media: {
            kind: 'file',
            name: 'notes.pdf',
            mimeType: 'application/pdf',
            sizeBytes: 340,
            dataUrl: `data:application/pdf;base64,${samplePdfB64}`,
          },
          createdAt: Date.now(),
          deliveredVia: 'cloud',
          pendingNearbyAck: false,
          pendingCloudUpload: false,
        },
      ]}
      nearbyStatus="idle"
      nearbyPeerName={null}
      cloudStatus="synced"
      isCloudLinked={true}
      isOnline={true}
      motionEnabled={false}
      onSendMessage={(txt, opts) =>
        sentPayloads.push({ text: txt, kind: opts?.media?.kind })
      }
      onClearChat={async () => 'cleared-local'}
      onOpenSyncModal={() => {}}
    />
  );

  // Verify existing media bubbles render cleanly
  assert.ok(screen.getByRole('button', { name: 'عرض الصورة sunset.png بالحجم الكامل' }));
  assert.ok(screen.getByRole('button', { name: 'تشغيل الرسالة الصوتية' }));
  assert.ok(screen.getByRole('button', { name: 'تنزيل الملف notes.pdf' }));

  // Verify dangerous file is rejected in UI alert
  const fileInput = screen.getByLabelText('اختيار ملف لإرساله') as HTMLInputElement;
  const badFile = new File(['<html></html>'], 'bad.html', { type: 'text/html' });
  fireEvent.change(fileInput, { target: { files: [badFile] } });
  await waitFor(() => {
    assert.ok(screen.getByRole('alert'));
  });

  // Verify safe PDF file attaches, previews, and sends with media payload
  const goodPdf = new File(['%PDF-1.4 test'], 'خطة.pdf', { type: 'application/pdf' });
  fireEvent.change(fileInput, { target: { files: [goodPdf] } });
  await waitFor(() => {
    assert.ok(screen.getByRole('note', { name: 'مرفق جاهز للإرسال' }));
  });
  fireEvent.click(screen.getByRole('button', { name: 'إرسال الرسالة' }));
  assert.equal(sentPayloads.length, 1);
  assert.equal(sentPayloads[0]?.kind, 'file');
});

test('PartnerConnectionBadge acts as an interactive carved button revealing status and opening sync', () => {
  let tapCount = 0;
  let syncOpenCount = 0;

  render(
    <PartnerConnectionBadge
      role="wife"
      status="connected"
      motionEnabled={false}
      onTapFeedback={() => {
        tapCount += 1;
      }}
      onOpenSync={() => {
        syncOpenCount += 1;
      }}
    />
  );

  const badgeBtn = screen.getByRole('button', { name: 'حالة الاتصال بـ الشريك: متصل' });
  fireEvent.click(badgeBtn);
  assert.equal(tapCount, 1);
  assert.equal(syncOpenCount, 0);

  const statusPillBtn = screen.getByRole('button', { name: /متصل.*الربط/ });
  fireEvent.click(statusPillBtn);
  assert.equal(tapCount, 2);
  assert.equal(syncOpenCount, 1);
});

test('QuestionScreen supports v15.0 Living Engine: Covenant card, Sensory Heat Slider, defer, and stage light', () => {
  const realm = SAMPLE_REALMS[0];
  const scaleIdx = realm.sets[0].questions.findIndex((q) => q.interactionKind === 'scale');
  assert.ok(scaleIdx >= 0);

  let dismissedCovenant = false;
  let deferredId = '';
  let confirmedOpts: string[] = [];

  render(
    <QuestionScreen
      realm={realm}
      set={realm.sets[0]}
      savedAnswers={{}}
      initialQuestionIndex={scaleIdx}
      showCovenantCard
      onDismissCovenant={() => {
        dismissedCovenant = true;
      }}
      onDeferQuestion={(qId) => {
        deferredId = qId;
      }}
      onConfirmAnswer={(_qId, opts) => {
        confirmedOpts = opts;
      }}
      onCompleteSet={() => {}}
      onExitRound={() => {}}
      onSelectSound={() => {}}
      onConfirmSound={() => {}}
      motionEnabled={false}
    />
  );

  const section = screen.getByRole('region', { name: 'تجربة الأسئلة' });
  assert.equal(section.getAttribute('data-stage-light'), 'pearl');

  // Non-blocking Warm Covenant Card can be dismissed cleanly
  assert.ok(screen.getByRole('region', { name: 'ميثاق الصدق والدفء' }));
  fireEvent.click(screen.getByRole('button', { name: /فهمت · لنبدأ/ }));
  assert.equal(dismissedCovenant, true);

  // gentleLeadIn and Sensory Heat Slider render cleanly
  const q = realm.sets[0].questions[scaleIdx];
  if (q.gentleLeadIn) {
    assert.ok(screen.getByText(q.gentleLeadIn));
  }
  assert.ok(screen.getByRole('radiogroup', { name: 'مقياس النبض الحسي' }));

  // Tap station 3 and verify expanded reading card reveals full label & confirms
  const radios = screen.getAllByRole('radio');
  assert.equal(radios.length, q.options.length);
  fireEvent.click(radios[2]);
  assert.equal(radios[2].getAttribute('aria-checked'), 'true');
  assert.ok(screen.getByText(q.options[2].label));

  // Defer button works cleanly
  fireEvent.click(screen.getByRole('button', { name: 'تأجيل النبضة لليلة أخرى' }));
  assert.equal(deferredId, q.id);
  assert.deepEqual(confirmedOpts, []);
});

test('QuestionScreen v15.0 enforces zero-banner stacking (covenant -> smart-anchor -> whisper) and Warm Detour', () => {
  const deepRealm = SAMPLE_REALMS[16]; // a17, readinessTier: 5, has primingWhisper
  let dismissedCovenant = false;
  let dismissedAnchorRealmId = '';
  let whisperSeenRealmId = '';
  let warmDetourTriggered = false;

  render(
    <QuestionScreen
      realm={deepRealm}
      set={deepRealm.sets[0]}
      savedAnswers={{}}
      initialQuestionIndex={0}
      showCovenantCard
      hasSafetyFoundation={false}
      seenWhisperRealmIds={[]}
      dismissedSmartAnchorRealmIds={[]}
      onDismissCovenant={() => {
        dismissedCovenant = true;
      }}
      onDismissSmartAnchor={(rId) => {
        dismissedAnchorRealmId = rId;
      }}
      onWhisperSeen={(rId) => {
        whisperSeenRealmId = rId;
      }}
      onWarmDetour={() => {
        warmDetourTriggered = true;
      }}
      onConfirmAnswer={() => {}}
      onCompleteSet={() => {}}
      onExitRound={() => {}}
      onSelectSound={() => {}}
      onConfirmSound={() => {}}
      motionEnabled={false}
    />
  );

  // Stage light switches to plum for readinessTier >= 5
  const section = screen.getByRole('region', { name: 'تجربة الأسئلة' });
  assert.equal(section.getAttribute('data-stage-light'), 'plum');

  // Zero-banner stacking: ONLY covenant is rendered first
  assert.ok(screen.getByRole('region', { name: 'ميثاق الصدق والدفء' }));
  assert.equal(screen.queryByRole('note', { name: 'مرساة الأمان' }), null);
  assert.equal(screen.queryByRole('note', { name: 'همسة تمهيدية للمحور' }), null);

  // Dismissing covenant reveals ONLY smart-anchor
  fireEvent.click(screen.getByRole('button', { name: /فهمت · لنبدأ/ }));
  assert.equal(dismissedCovenant, true);
  assert.ok(screen.getByRole('note', { name: 'مرساة الأمان' }));
  assert.equal(screen.queryByRole('note', { name: 'همسة تمهيدية للمحور' }), null);

  // Dismissing smart-anchor reveals ONLY priming whisper
  fireEvent.click(screen.getByRole('button', { name: /فهمت · أحفظ حدودي/ }));
  assert.equal(dismissedAnchorRealmId, deepRealm.id);
  assert.ok(screen.getByRole('note', { name: 'همسة تمهيدية للمحور' }));

  // Dismissing priming whisper records whisper seen
  fireEvent.click(screen.getByRole('button', { name: 'مستعدة' }));
  assert.equal(whisperSeenRealmId, deepRealm.id);
  assert.equal(screen.queryByRole('note', { name: 'همسة تمهيدية للمحور' }), null);

  // Warm Detour button invokes onWarmDetour
  fireEvent.click(screen.getByRole('button', { name: 'تغيير مسار لطيف' }));
  assert.equal(warmDetourTriggered, true);
});

test('QuestionScreen renders empty-pulse sanctuary cleanly without crashing when questions is []', () => {
  const emptyRealm = GAME_REALMS[0];
  const emptySet = { ...emptyRealm.sets[0], questions: [] };
  assert.equal(emptySet.questions.length, 0);

  let exited = false;
  render(
    <QuestionScreen
      realm={emptyRealm}
      set={emptySet}
      savedAnswers={{}}
      initialQuestionIndex={0}
      onConfirmAnswer={() => {}}
      onCompleteSet={() => {}}
      onExitRound={() => {
        exited = true;
      }}
      onSelectSound={() => {}}
      onConfirmSound={() => {}}
      motionEnabled={false}
    />
  );

  assert.ok(screen.getByRole('region', { name: 'محطة قيد التجهيز' }));
  assert.ok(screen.getByText('هذه النبضة مهيّأة ومغلّفة بالحرير'));
  fireEvent.click(screen.getAllByRole('button', { name: /العودة للمحاور/ })[0]);
  assert.equal(exited, true);
});

test('Husband Pre-Answer Blind Prediction saves secret guess before partner answers', () => {
  const realm = SAMPLE_REALMS[0];
  const set = realm.sets[0];
  const q1 = set.questions[0];
  const savedGuesses: Record<string, string[]> = {};

  render(
    <QuestionScreen
      realm={realm}
      set={set}
      savedAnswers={{}}
      initialQuestionIndex={0}
      partnerView={{
        partnerName: 'مريم',
        partnerAnswers: {},
        partnerPredictions: {},
        onSetPartnerPrediction: (questionId, guessedOptionIds) => {
          savedGuesses[questionId] = guessedOptionIds;
        },
      }}
      onConfirmAnswer={() => {}}
      onCompleteSet={() => {}}
      onExitRound={() => {}}
      onSelectSound={() => {}}
      onConfirmSound={() => {}}
      motionEnabled={false}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: new RegExp(q1.options[1].label) }));
  fireEvent.click(screen.getByRole('button', { name: 'حفظ توقّعك السري' }));

  assert.deepEqual(savedGuesses[q1.id], [q1.options[1].id]);
  assert.ok(screen.getByText(/تم حفظ توقّعك السري/));
});

test('RealmsScreen renders Nightly Vibe Gate, Real-World Check-In, and opens pulses inside RealmLevelSheetModal', () => {
  const realm = SAMPLE_REALMS[0];
  const firstSet = realm.sets[0];
  const progress = createInitialProgress('wife', true);
  // Mark first set complete so pendingCheckIn triggers
  const completedProgress = {
    ...progress,
    answersBySet: {
      [firstSet.id]: Object.fromEntries(firstSet.questions.map((q) => [q.id, [q.options[0].id]])),
    },
    completedSetIds: [firstSet.id],
  };

  let pickedMood: string | null = null;
  let checkInOutcome = '';
  let reviewedSetId = '';

  render(
    <RealmsScreen
      realms={SAMPLE_REALMS}
      progress={completedProgress}
      initialRealmId={realm.id}
      onBack={() => {}}
      onSelectLevel={() => {}}
      onReviewCompletedSet={(_rId, sId) => {
        reviewedSetId = sId;
      }}
      onSelectSessionMood={(mood) => {
        pickedMood = mood;
      }}
      onRecordRealityCheckIn={(_setId, outcome) => {
        checkInOutcome = outcome;
      }}
      motionEnabled={false}
    />
  );

  // Nightly Vibe Gate
  fireEvent.click(screen.getByRole('button', { name: 'فضولية ومشاغبة' }));
  assert.equal(pickedMood, 'curious');

  // Real-World Check-In
  assert.ok(screen.getByRole('region', { name: 'متابعة خطوة الليلة السابقة' }));
  fireEvent.click(screen.getByRole('button', { name: 'جرّبناه وأشعلني' }));
  assert.equal(checkInOutcome, 'ignited');

  // Pulses appear inside the modal when opening the realm
  assert.equal(screen.queryByRole('tablist', { name: `نبضات ${realm.title}` }), null);
  fireEvent.click(screen.getByRole('button', { name: `فتح ${realm.title}` }));
  assert.ok(screen.getByText('اختاري مستوى الجرأة'));
  fireEvent.click(screen.getByRole('button', { name: new RegExp(`${firstSet.title}.*مكتمل`) }));
  fireEvent.click(screen.getByRole('button', { name: /مراجعة البطاقات والقصاصات/ }));
  assert.equal(reviewedSetId, firstSet.id);
});

test('ModesScreen places المجلة المصوّرة first before نمط الأسئلة and launches MagazineScreen cleanly', async () => {
  const progress = createInitialProgress('wife', true);
  let openedMagazine = false;

  render(
    <ModesScreen
      modes={GAME_MODES}
      realms={SAMPLE_REALMS}
      progress={progress}
      onOpenMagazine={() => {
        openedMagazine = true;
      }}
      onExploreRealms={() => {}}
      motionEnabled={false}
    />
  );

  const listItems = screen.getAllByRole('listitem');
  assert.equal(listItems.length, 5);
  assert.match(listItems[0].textContent ?? '', /المجلة المصوّرة/);
  assert.match(listItems[1].textContent ?? '', /نمط الأسئلة/);

  fireEvent.click(screen.getByRole('button', { name: /تصفّح المجلة/ }));
  assert.equal(openedMagazine, true);
});

async function enterFirstIssueChapter(): Promise<void> {
  await waitFor(() => {
    assert.ok(
      screen.queryByRole('button', { name: 'دخول العدد' }) ||
        screen.queryByRole('button', { name: 'فتح فهرس العدد' })
    );
  });
  if (screen.queryByRole('button', { name: 'دخول العدد' })) {
    fireEvent.click(screen.getByRole('button', { name: 'دخول العدد' }));
  } else {
    fireEvent.click(screen.getByRole('button', { name: 'فتح فهرس العدد' }));
  }
  await waitFor(() => {
    assert.ok(screen.getByRole('region', { name: 'فهرس العدد' }));
  });
  const indexList = screen.getByRole('list', { name: 'أبواب العدد' });
  const firstBtn = indexList.querySelector('button');
  assert.ok(firstBtn, 'Expected at least one chapter entry in فهرس العدد');
  fireEvent.click(firstBtn);
  await waitFor(() => {
    assert.ok(screen.getByRole('navigation', { name: 'التنقل داخل العدد' }));
  });
}

function stepToNextIssueChapter(): boolean {
  const nav = screen.queryByRole('navigation', { name: 'التنقل داخل العدد' });
  if (!nav) return false;
  const nextBtn = Array.from(nav.querySelectorAll('button')).find((b) =>
    (b.textContent ?? '').includes('التالي:')
  );
  if (!nextBtn) return false;
  fireEvent.click(nextBtn);
  return true;
}

test('MagazineScreen loads 12 sequential editorial issues and navigates cleanly through cover, TOC index, and chapters', async () => {
  const progress = createInitialProgress('wife', true);
  const exploredCalls: Array<{ issueId: string; pageId: string }> = [];
  let openedRealms = false;

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExploreRealms={() => {
        openedRealms = true;
      }}
      onExplorePage={(issueId, pageId) => {
        exploredCalls.push({ issueId, pageId });
      }}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  // Verify floating editorial welcome splash renders with 'ليالي الورد' and Queen welcome, and closes on tap
  const splashDialog = screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' });
  assert.ok(screen.getByText('ليالي الورد'));
  assert.ok(screen.getByText('مرحباً بكِ في مجلتكِ أيتها الملكة'));
  fireEvent.click(splashDialog);
  assert.equal(screen.queryByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }), null);

  // Verify grouped editorial tracks & issues grid renders cleanly
  await waitFor(() => {
    const topicsRegion = screen.getByRole('region', { name: 'شاشة مواضيع المجلة' });
    assert.ok(topicsRegion.className.includes('overflow-hidden'));
    assert.ok(screen.getAllByText('الملكة أولاً').length >= 1);
    assert.ok(screen.getByRole('list', { name: 'أعداد المجلة' }));
  });
  assert.equal(screen.queryByText(/اثنا عشر عدداً من الانسجام والشغف/), null);
  assert.equal(screen.queryByText('المرحلة ١'), null);
  assert.equal(screen.queryByRole('tablist', { name: 'تصفية أعداد المجلة' }), null);

  // Open first issue -> opens Cover Card with TOC entry
  const openBtns = screen.getAllByRole('button', { name: /تصفّح العدد/ });
  assert.equal(openBtns.length, 12);
  fireEvent.click(openBtns[0]);
  await waitFor(() => {
    assert.equal(exploredCalls[0]?.issueId, 'mag-01');
    assert.ok(screen.getByText('تاجكِ لا يسقط خلف الباب الموصد… بل هنا تبدأ ثورتكِ الحقيقية'));
    assert.ok(screen.getByRole('button', { name: 'دخول العدد' }));
  });
  assert.equal(screen.queryByText('خلاصة الليلة وهمسة لزوجكِ'), null);
  assert.equal(screen.queryByRole('group', { name: 'حجم خط القراءة' }), null);
  assert.equal(screen.queryByRole('button', { name: 'تكبير حجم الخط' }), null);
  assert.equal(document.querySelector('.ad-reader-scale-lg'), null);

  // Enter Chapter 1 via TOC Index and step forward until summary/scratch card appears
  await enterFirstIssueChapter();
  let foundSummary = false;
  for (let step = 0; step < 12; step++) {
    if (screen.queryByText('خلاصة الليلة وهمسة لزوجكِ')) {
      foundSummary = true;
      break;
    }
    if (!stepToNextIssueChapter()) break;
  }
  assert.equal(foundSummary, true);
  assert.ok(exploredCalls.length > 1);

  // Return to TOC index cleanly via inline footer button, then back to cover
  fireEvent.click(screen.getByRole('button', { name: 'فتح فهرس العدد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('region', { name: 'فهرس العدد' }));
  });
  fireEvent.click(screen.getAllByRole('button', { name: 'العودة لغلاف العدد' })[0]);
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'دخول العدد' }));
  });

  // Return cleanly to the topics screen via compact top button
  fireEvent.click(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('list', { name: 'أعداد المجلة' }));
  });
  assert.equal(openedRealms, false);
});

test('MagazineScreen renders Issue 8 story card, toggles alternate ending, and shares whisper cleanly', async () => {
  const progress = createInitialProgress('wife', true);
  const discussed: string[] = [];

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      initialIssueId="mag-08"
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      onDiscussInChat={(input) => {
        discussed.push(typeof input === 'string' ? input : input.text);
      }}
      motionEnabled={false}
    />
  );

  await waitFor(() => {
    assert.ok(screen.getByRole('article', { name: 'عهد الحرير والسيادة' }));
    assert.ok(screen.getByText('حين تختارين دوركِ في المسرح الحميم… يسقط نصف الخجل في ثانية'));
  });

  // Enter Issue TOC and advance to branching-story card
  await enterFirstIssueChapter();
  for (let step = 0; step < 10; step++) {
    if (screen.queryByText('خلف الباب المخملي: من يقود الليلة؟')) break;
    if (!stepToNextIssueChapter()) break;
  }
  assert.ok(screen.getByText('خلف الباب المخملي: من يقود الليلة؟'));

  // Walk through two interactive choices to reach the Empress ending
  fireEvent.click(screen.getByRole('button', { name: /أمسك الوشاح/ }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: /أغمض عينيك/ }));
  });
  fireEvent.click(screen.getByRole('button', { name: /أغمض عينيك/ }));
  await waitFor(() => {
    assert.ok(screen.getByText('تاج الملكة الآمرة'));
  });

  // Open endings gallery sheet, preview alternate ending, and share whisper to chat
  fireEvent.click(screen.getByRole('button', { name: /معرض النهايات/ }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: /القيادة الصريحة المشتعلة/ }));
  });
  fireEvent.click(screen.getByRole('button', { name: /القيادة الصريحة المشتعلة/ }));
  const storyShareBtn = await screen.findByRole('button', { name: 'إرسال للدردشة' });
  fireEvent.click(storyShareBtn);
  assert.equal(discussed.length, 1);
  assert.match(discussed[0], /الليلة سأضع يدك بنفسي/);
});

test('MagazineScreen renders Issue 12 complete transformation arc cleanly across chapter navigation', async () => {
  const progress = createInitialProgress('wife', true);

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      initialIssueId="mag-12"
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  await waitFor(() => {
    assert.ok(screen.getByRole('article', { name: 'ذروة الشغف الحلال' }));
    assert.ok(screen.getByText('حين يجتمع الأمان المطلق مع أقصى جرأة… تشتعل فيكِ ليلةٌ لا تُنسى'));
  });

  await enterFirstIssueChapter();
  let foundSensory = false;
  let foundCovenant = false;
  for (let step = 0; step < 12; step++) {
    if (screen.queryByText('ليلة الشمع الأحمر… ثلاثون دقيقة بلا تردّد')) foundSensory = true;
    if (screen.queryByText('صمّمي «لائحة الجرأة القصوى» لليلتكِ')) foundCovenant = true;
    if (foundSensory && foundCovenant) break;
    if (!stepToNextIssueChapter()) break;
  }
  assert.equal(foundSensory, true);
  assert.equal(foundCovenant, true);
});

test('MagazineScreen opens dedicated Fantasy Chapter gallery, unfolds 4-stage marital scenes horizontally, favorites, shares whispers, and returns cleanly', async () => {
  const progress = createInitialProgress('wife', true);
  const seenScenes: string[] = [];
  const favScenes: string[] = [];
  const discussedRefs: Array<{ text: string; itemId?: string }> = [];

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      onMarkFantasySeen={(sceneId) => {
        seenScenes.push(sceneId);
      }}
      onToggleFavoriteFantasy={(sceneId) => {
        favScenes.push(sceneId);
      }}
      onDiscussInChat={(input) => {
        if (typeof input === 'string') {
          discussedRefs.push({ text: input });
        } else {
          discussedRefs.push({ text: input.text, itemId: input.cardRef?.itemId });
        }
      }}
      motionEnabled={false}
    />
  );

  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));

  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'دخول باب الخيالات الزوجية المصوّرة' }));
  });

  // Open Fantasy Portal directly from the Tracks grid showcase card
  fireEvent.click(screen.getByRole('button', { name: 'دخول باب الخيالات الزوجية المصوّرة' }));
  await waitFor(() => {
    assert.ok(screen.getByText('باب الخيالات الزوجية المصوّرة'));
    assert.ok(screen.getByText(/الاعتراف الصريح وفتح الجسد بيديكِ/));
    assert.ok(screen.getByText(/وهج القمة، الختام الدافئ، والجولة الثانية/));
  });
  assert.equal(screen.queryByRole('tablist', { name: 'تصفية الخيالات' }), null);

  // Open first fantasy scene -> horizontal card deck starts at Stage 1
  const openSceneBtns = screen.getAllByRole('button', { name: /عيشي المشهد/ });
  assert.equal(openSceneBtns.length, 4);
  fireEvent.click(openSceneBtns[0]);

  await waitFor(() => {
    assert.ok(screen.getByText('١ · المشهد البصري'));
    assert.ok(screen.getByRole('navigation', { name: 'التنقل بين بطاقات المشهد' }));
  });
  assert.equal(screen.queryByText('٢ · تصاعد الحواس'), null);
  assert.equal(screen.queryByRole('group', { name: 'حجم خط القراءة' }), null);
  assert.equal(screen.queryByRole('button', { name: 'تكبير حجم الخط' }), null);
  assert.equal(document.querySelector('.ad-reader-scale-lg'), null);
  assert.ok(seenScenes.includes('fant-01'));

  // Bookmark & verify 4-6 breathing coach work right from the scene header/bar
  fireEvent.click(screen.getByRole('button', { name: /حفظ .* في الخيالات المفضلة/ }));
  assert.ok(favScenes.includes('fant-01'));

  fireEvent.click(screen.getByRole('button', { name: /التنفّس العميق/ }));
  await waitFor(() => {
    assert.ok(screen.getByText(/شهيقٌ هادئ عبر الأنف/));
    assert.ok(screen.getByText(/املئي أسفل بطنكِ ببطء/));
  });

  // Step through Stage 2, Stage 3, Stage 4, and Final Science/Whisper card
  fireEvent.click(screen.getByRole('button', { name: 'البطاقة التالية' }));
  assert.ok(screen.getByText('٢ · تصاعد الحواس'));
  fireEvent.click(screen.getByRole('button', { name: 'البطاقة التالية' }));
  assert.ok(screen.getByText('٣ · ذروة الصورة'));
  fireEvent.click(screen.getByRole('button', { name: 'البطاقة التالية' }));
  assert.ok(screen.getByText('٤ · الهمس والاحتواء'));
  fireEvent.click(screen.getByRole('button', { name: 'البطاقة التالية' }));
  assert.ok(screen.getByText('التفسير العصبي والحسّي للمشهد'));

  fireEvent.click(screen.getByRole('button', { name: 'إرسال للدردشة' }));
  assert.equal(discussedRefs.length, 1);
  assert.equal(discussedRefs[0]?.itemId, 'fantasies');

  // Verify top bar stays clear (no top-header back button label 'العودة لفصول الخيالات')
  assert.equal(screen.queryByRole('button', { name: 'العودة لفصول الخيالات' }), null);
});

test('MagazineScreen displays open confession pull-quote on chapter card without envelope lock and shares whisper into chat', async () => {
  const progress = createInitialProgress('wife', true);
  const discussed: string[] = [];

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      initialIssueId="mag-04"
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      onDiscussInChat={(input) => {
        discussed.push(typeof input === 'string' ? input : input.text);
      }}
      motionEnabled={false}
    />
  );

  await enterFirstIssueChapter();

  // Advance to the wax-seal confession card and break the seal to read & share letter
  for (let step = 0; step < 10; step++) {
    if (screen.queryByRole('button', { name: /اكشفي السرّ/ })) break;
    if (!stepToNextIssueChapter()) break;
  }
  fireEvent.click(screen.getByRole('button', { name: /اكشفي السرّ/ }));
  await waitFor(() => {
    assert.ok(screen.getByText(/كنتُ أكتفي بالتنفّس المكتوم/));
  });

  const shareBtns = await screen.findAllByRole('button', { name: 'إرسال للدردشة' });
  fireEvent.click(shareBtns[0]);
  assert.equal(discussed.length, 1);
  assert.match(discussed[0], /كنتُ أكتفي بالتنفّس المكتوم/);
});

test('MagazineScreen organizes existing content into specialized Wife-only tracks without header clutter', async () => {
  const progress = createInitialProgress('wife', true);

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  assert.ok(screen.getByText('ليالي الورد'));
  assert.ok(screen.getByText('مرحباً بكِ في مجلتكِ أيتها الملكة'));
  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));

  await waitFor(() => {
    assert.ok(screen.getByRole('list', { name: 'أعداد المجلة' }));
    assert.ok(screen.getByRole('heading', { name: 'الأساسيات' }));
    assert.ok(screen.getByRole('heading', { name: 'الفموي' }));
    assert.ok(screen.getByRole('heading', { name: 'الخلفي' }));
    assert.ok(screen.getByRole('heading', { name: 'الحواس والسيادة' }));
    assert.ok(screen.getByRole('heading', { name: 'الخيال المصوّر' }));
  });

  // Verify Magazine top bar, track filter rail, and intro lead are removed
  assert.equal(screen.queryByText('مجلة الزوجة'), null);
  assert.equal(screen.queryByRole('group', { name: 'مسارات التجربة الزوجية' }), null);
  assert.equal(screen.queryByText(/اثنا عشر عدداً من الانسجام والشغف/), null);
  assert.equal(screen.queryByRole('button', { name: 'فتح خريطة المسارات ومكتبة المرئيات' }), null);
  assert.equal(screen.queryByRole('button', { name: 'العودة لغلاف المجلة' }), null);
});

test('MagazineScreen supports direct grid bookmarking and opening an editorial issue cleanly', async () => {
  const progress = createInitialProgress('wife', true);
  const favorited: string[] = [];
  const explored: Array<{ issueId: string; pageId: string }> = [];

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={(issueId, pageId) => {
        explored.push({ issueId, pageId });
      }}
      onToggleFavoriteIssue={(issueId) => {
        favorited.push(issueId);
      }}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));

  await waitFor(() => {
    assert.ok(screen.getAllByText('فراملكِ ومحرّككِ').length >= 1);
    assert.equal(screen.queryByText('مجلة الزوجة'), null);
    assert.equal(screen.queryByRole('group', { name: 'طريقة عرض المسارات' }), null);
  });

  // Bookmark straight from the editorial grid card without opening the issue
  fireEvent.click(screen.getByRole('button', { name: /حفظ فراملكِ ومحرّككِ في المفضلة/ }));
  assert.deepEqual(favorited, ['mag-07']);

  // Open issue directly from the grid card
  fireEvent.click(screen.getByRole('button', { name: /تصفّح العدد.*فراملكِ ومحرّككِ/ }));
  await waitFor(() => {
    assert.ok(explored.some((e) => e.issueId === 'mag-07'));
  });

  await enterFirstIssueChapter();
  for (let step = 0; step < 10; step++) {
    if (screen.queryByText(/تطبيق قاعدة العشر دقائق الليلة/)) break;
    if (!stepToNextIssueChapter()) break;
  }
  assert.ok(screen.getByText(/تطبيق قاعدة العشر دقائق الليلة/));
});

test('MagazineScreen restores universal breathing coach, scratch whisper reveal callback, and sealed Covenant contract', async () => {
  const progress = createInitialProgress('wife', true);
  const revealedIds: string[] = [];

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      initialIssueId="mag-12"
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={(scratchId) => {
        revealedIds.push(scratchId);
      }}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: /التنفّس العميق/ }));
  });

  await enterFirstIssueChapter();

  // Advance to the scratch-cards card
  for (let step = 0; step < 12; step++) {
    if (screen.queryByRole('button', { name: /اكشفي الهمسة السرية/ })) break;
    if (!stepToNextIssueChapter()) break;
  }
  fireEvent.click(screen.getByRole('button', { name: /اكشفي الهمسة السرية/ }));
  assert.equal(revealedIds.length, 1);
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'نسخ الهمسة' }));
  });
  fireEvent.click(screen.getByRole('button', { name: 'إغلاق الهمسة' }));

  // Advance to the covenant-contract card
  for (let step = 0; step < 4; step++) {
    if (screen.queryByRole('button', { name: 'ختم ليلة الجرأة القصوى' })) break;
    if (!stepToNextIssueChapter()) break;
  }
  fireEvent.click(screen.getByRole('button', { name: 'ختم ليلة الجرأة القصوى' }));
  await waitFor(() => {
    assert.ok(screen.getByText('مختوم بالتراضي والخصوصية'));
    assert.ok(screen.getByRole('button', { name: 'نسخ الميثاق' }));
  });
});

test('MagazineScreen adapts intro for husband role and shows resume badge inside in-progress grid card instead of header', async () => {
  const base = createInitialProgress('husband', true);
  const progress = {
    ...base,
    modeProgress: {
      ...base.modeProgress,
      magazine: {
        ...base.modeProgress.magazine!,
        exploredPageIds: ['mag01-p1'],
      },
    },
  };

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  assert.ok(screen.getByText('مرحباً بك في مجلة ليالي الورد'));
  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));

  await waitFor(() => {
    // No top header bar resume button
    assert.equal(screen.queryByText(/^استكمال: الملكة أولاً$/), null);
    // Resume CTA sits cleanly inside the in-progress issue card
    assert.ok(screen.getByText(/استكمال ·/));
    assert.ok(screen.getByRole('button', { name: /تصفّح العدد.*الملكة أولاً — استكمال/ }));
    assert.ok(screen.getAllByText('اقرأ الآن').length >= 1);
  });

  fireEvent.click(screen.getByRole('button', { name: /تصفّح العدد.*الملكة أولاً — استكمال/ }));
  await waitFor(() => {
    assert.ok(screen.getByText('تاجكِ لا يسقط خلف الباب الموصد… بل هنا تبدأ ثورتكِ الحقيقية'));
  });
});

test('LogScreen surfaces Fantasy scenes and revealed Magazine scratch whispers and deep-links cleanly', async () => {
  const base = createInitialProgress('wife', true);
  const progress = {
    ...base,
    modeProgress: {
      ...base.modeProgress,
      magazine: {
        ...base.modeProgress.magazine!,
        seenFantasyIds: ['fant-01'],
        favoriteFantasyIds: ['fant-01'],
        revealedScratchIds: ['sc-01-partner'],
      },
    },
  };
  const openedIds: Array<string | undefined> = [];

  render(
    <LogScreen
      realms={SAMPLE_REALMS}
      modes={GAME_MODES}
      progress={progress}
      initialTab="magazine"
      onResetSet={() => {}}
      onOpenMagazine={(issueId) => {
        openedIds.push(issueId);
      }}
      motionEnabled={false}
    />
  );

  await waitFor(() => {
    assert.ok(screen.getByText('مشاهد الخيالات المفضلة:'));
    assert.ok(screen.getByText(/الاعتراف الصريح وفتح الجسد بيديكِ/));
    assert.ok(screen.getByText('همسات مجلة مكشوفة'));
    assert.ok(screen.getByText('همسات سرّية مكشوفة:'));
  });

  fireEvent.click(screen.getByRole('button', { name: /الاعتراف الصريح وفتح الجسد بيديكِ/ }));
  assert.deepEqual(openedIds, ['fant-01']);

  await new Promise((resolve) => setTimeout(resolve, 480));
  fireEvent.click(screen.getByRole('button', { name: /بدايةٌ تقودينها من الثانية الأولى/ }));
  assert.deepEqual(openedIds, ['fant-01', 'mag-01']);
});

test('MagazineScreen supports optional cross-discovery jumps between issues and linked fantasy scenes via chapters', async () => {
  const progress = createInitialProgress('wife', true);

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      initialIssueId="mag-02"
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  await enterFirstIssueChapter();

  // Advance to the discovery card inside mag-02
  for (let step = 0; step < 12; step++) {
    if (screen.queryByLabelText('شبكة الاكتشاف الاختيارية')) break;
    if (!stepToNextIssueChapter()) break;
  }

  await waitFor(() => {
    assert.ok(screen.getByLabelText('شبكة الاكتشاف الاختيارية'));
    assert.ok(screen.getByRole('button', { name: /طقس التدرّج الحريري بالزيت الدافئ/ }));
  });

  // Tap paired Fantasy scene -> opens Fantasy reader; advance to final card for Scientific Anchor bridge back to mag-02
  fireEvent.click(screen.getByRole('button', { name: /طقس التدرّج الحريري بالزيت الدافئ/ }));
  await waitFor(() => {
    assert.ok(screen.getByLabelText('قارئ الصور الخيالية'));
  });

  for (let step = 0; step < 6; step++) {
    if (screen.queryByLabelText('المرجع العلمي والأمان المرتبط بهذا المشهد')) break;
    const nextBtn = screen.getByRole('button', { name: 'البطاقة التالية' });
    if ((nextBtn as HTMLButtonElement).disabled) break;
    fireEvent.click(nextBtn);
  }
  assert.ok(screen.getByLabelText('المرجع العلمي والأمان المرتبط بهذا المشهد'));

  // Jump back via Scientific Anchor button -> returns to mag-02
  fireEvent.click(screen.getByRole('button', { name: /خرافات العتمة/ }));
  await waitFor(() => {
    assert.ok(screen.getByRole('article', { name: 'خرافات العتمة' }));
    assert.ok(screen.getByText(/ليس كل ما يُهمَس في العتمة حقيقةً/));
  });

  // Return to Shelf via compact top button
  assert.equal(screen.queryByRole('button', { name: 'العودة لرف المجلة' }), null);
  fireEvent.click(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('list', { name: 'أعداد المجلة' }));
    assert.equal(screen.queryByText('مجلة الزوجة'), null);
  });
});

test('MagazineScreen shows welcome splash once per session, supports in-reader bookmarking, directional card motion, and single-focus tabs', async () => {
  const progress = createInitialProgress('wife', true);
  const favorited: string[] = [];

  const firstMount = render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={(id) => favorited.push(id)}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  // First visit in session shows welcome cover, then dismissing marks session seen
  const splash = screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' });
  fireEvent.click(splash);
  assert.equal(screen.queryByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }), null);
  firstMount.unmount();

  // Re-mounting in same session opens directly to shelf without repeating splash
  const secondMount = render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={(id) => favorited.push(id)}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );
  assert.equal(screen.queryByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }), null);
  await waitFor(() => {
    assert.ok(screen.getByRole('list', { name: 'أعداد المجلة' }));
  });
  assert.equal(screen.queryByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }), null);
  secondMount.unmount();

  // Opening issue directly with motionEnabled=true verifies directional animations, in-reader bookmark, and single-focus tabs
  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      initialIssueId="mag-01"
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={(id) => favorited.push(id)}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={true}
    />
  );

  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'حفظ الملكة أولاً في المفضلة' }));
  });
  fireEvent.click(screen.getByRole('button', { name: 'حفظ الملكة أولاً في المفضلة' }));
  assert.deepEqual(favorited, ['mag-01']);

  await enterFirstIssueChapter();
  await waitFor(() => {
    assert.ok(document.querySelector('.ad-anim-card-next'));
  });

  // Step until the hotspot-map exploration tablist appears, then switch focus tabs
  for (let step = 0; step < 8; step++) {
    if (screen.queryByRole('tablist', { name: 'محطات الخريطة' })) break;
    if (!stepToNextIssueChapter()) break;
  }
  const hotspotTablist = screen.getByRole('tablist', { name: 'محطات الخريطة' });
  assert.ok(hotspotTablist.closest('[data-no-deck-swipe="true"]'));
  const hotspotTabs = hotspotTablist.querySelectorAll('[role="tab"]');
  assert.ok(hotspotTabs.length >= 2);
  fireEvent.click(hotspotTabs[1]);
  assert.equal(hotspotTabs[1].getAttribute('aria-selected'), 'true');

  // Return to cover from header button -> animates cleanly backward
  fireEvent.click(screen.getByRole('button', { name: 'فتح فهرس العدد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('region', { name: 'فهرس العدد' }));
  });
  fireEvent.click(screen.getAllByRole('button', { name: 'العودة لغلاف العدد' })[0]);
  await waitFor(() => {
    assert.ok(document.querySelector('.ad-anim-card-prev'));
  });
});

test('MagazineScreen eliminates orphan grid tiles, protects dark-mode fantasy scene contrast, and toggles final fantasy safety tab', async () => {
  const baseWife = createInitialProgress('wife', true);
  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={baseWife}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('list', { name: 'أعداد المجلة' }));
  });

  // Boutique shelf: clean masthead header without nav or filter bars, featured split lead card, single-issue split card, horizontal rails, and fantasy/tonight split portals
  assert.ok(screen.getByRole('heading', { name: 'مجلة ليالي الورد' }));
  assert.equal(screen.queryByRole('tablist', { name: 'أبواب المجلة' }), null);
  assert.equal(screen.queryByRole('tablist', { name: 'تصنيف أعداد المجلة' }), null);
  assert.ok(screen.getByText('(٥)'));
  assert.equal(document.querySelectorAll('[data-card-layout="featured-split"]').length, 1);
  assert.equal(document.querySelectorAll('[data-card-layout="single-split"]').length, 1);
  assert.equal(document.querySelectorAll('[data-card-layout="fantasy-split"]').length, 1);
  assert.equal(document.querySelectorAll('[data-card-layout="tonight-split"]').length, 1);
  assert.equal(document.querySelectorAll('[data-card-layout="boutique-rail"]').length, 21);

  // Open fantasy portal and verify dark-mode safe .ad-mag-scene-card class + final insight tabs
  fireEvent.click(screen.getByRole('button', { name: 'دخول باب الخيالات الزوجية المصوّرة' }));
  await waitFor(() => {
    assert.ok(document.querySelector('.ad-mag-scene-card'));
  });

  const sceneBtns = screen.getAllByRole('button', { name: /عيشي المشهد/ });
  fireEvent.click(sceneBtns[0]);
  await waitFor(() => {
    assert.ok(screen.getByRole('navigation', { name: 'التنقل بين بطاقات المشهد' }));
  });

  // Jump to final card and switch from neuroscience tab to comfort/safety tab
  for (let step = 0; step < 5; step++) {
    const nextBtn = screen.getByRole('button', { name: 'البطاقة التالية' });
    if ((nextBtn as HTMLButtonElement).disabled) break;
    fireEvent.click(nextBtn);
  }
  assert.ok(screen.getByRole('tablist', { name: 'خلفية المشهد العلمية والأمان' }));
  assert.ok(screen.getByText('التفسير العصبي والحسّي للمشهد'));
  fireEvent.click(screen.getByRole('tab', { name: 'الأمان والراحة' }));
  assert.ok(screen.getByText('ضمان راحتكِ وأمانكِ في الغرفة'));
});

test('MagazineScreen sensory upgrades: ambient sanctuary halo, velvet-to-silk veil switcher, meridian arc nodes, and interactive wax seal', async () => {
  const progress = createInitialProgress('wife', true);

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      initialIssueId="mag-04"
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  // Ambient sanctuary button toggles warm halo wrapper in reader
  const ambientBtn = await screen.findByRole('button', { name: 'أجواء الخلوة الهادئة' });
  assert.equal(ambientBtn.getAttribute('aria-pressed'), 'false');
  fireEvent.click(ambientBtn);
  assert.equal(ambientBtn.getAttribute('aria-pressed'), 'true');
  assert.ok(document.querySelector('.ad-ambient-stage'));

  await enterFirstIssueChapter();

  // Step forward in PAGE_READING_ARC_ORDER: curtain-slider (2) -> hotspot-map (3) -> wax-seal (5)
  for (let step = 0; step < 6; step++) {
    if (screen.queryByRole('tablist', { name: 'التركيز على أحد المشهدين' })) break;
    if (!stepToNextIssueChapter()) break;
  }
  assert.ok(screen.getByRole('tablist', { name: 'التركيز على أحد المشهدين' }));
  fireEvent.click(screen.getByRole('tab', { name: 'صمتُ التمنّي' }));
  assert.equal(screen.getByRole('tab', { name: 'صمتُ التمنّي' }).getAttribute('aria-selected'), 'true');
  fireEvent.click(screen.getByRole('tab', { name: 'الهمس القائد' }));
  assert.equal(screen.getByRole('tab', { name: 'الهمس القائد' }).getAttribute('aria-selected'), 'true');

  // Step forward to hotspot-map card and tap luminous meridian node #2
  for (let step = 0; step < 6; step++) {
    if (screen.queryByRole('tablist', { name: 'محطات الخريطة' })) break;
    if (!stepToNextIssueChapter()) break;
  }
  const hotspotTablist = screen.getByRole('tablist', { name: 'محطات الخريطة' });
  const arcNodeBtn2 = screen.getByRole('button', { name: /المحطة ٢:/ });
  fireEvent.click(arcNodeBtn2);
  const tabs = hotspotTablist.querySelectorAll('[role="tab"]');
  assert.equal(tabs[1].getAttribute('aria-selected'), 'true');

  // Step forward to wax-seal confession card -> open wax envelope & verify stationery letter sheet
  for (let step = 0; step < 6; step++) {
    if (screen.queryByRole('button', { name: /اكشفي السرّ/ })) break;
    if (!stepToNextIssueChapter()) break;
  }
  const waxSealBtn = screen.getByRole('button', { name: /اكشفي السرّ/ });
  fireEvent.click(waxSealBtn);
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'إغلاق الرسالة' }));
  });
  fireEvent.click(screen.getByRole('button', { name: 'إغلاق الرسالة' }));
});

test('FantasyChapterView supports ambient halo toggle and single-tap 5-step dramatic arc navigation', async () => {
  const progress = createInitialProgress('wife', true);

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'دخول باب الخيالات الزوجية المصوّرة' }));
  });
  fireEvent.click(screen.getByRole('button', { name: 'دخول باب الخيالات الزوجية المصوّرة' }));

  const openSceneBtns = await screen.findAllByRole('button', { name: /عيشي المشهد/ });
  fireEvent.click(openSceneBtns[0]);

  await waitFor(() => {
    assert.ok(screen.getByRole('group', { name: 'مسار المشهد' }));
  });

  // Ambient halo button activates sanctuary glow inside fantasy reader
  const ambientBtn = screen.getByRole('button', { name: 'أجواء الخلوة الهادئة' });
  fireEvent.click(ambientBtn);
  assert.equal(ambientBtn.getAttribute('aria-pressed'), 'true');
  assert.ok(document.querySelector('.ad-ambient-stage'));

  // Tap step 3 ('الذروة') and final step ('الخاتمة') directly via the scene dramatic arc
  fireEvent.click(screen.getByRole('button', { name: 'الانتقال إلى الذروة' }));
  assert.ok(screen.getByText('٣ · ذروة الصورة'));
  fireEvent.click(screen.getByRole('button', { name: 'الانتقال إلى الخاتمة' }));
  assert.ok(screen.getByText('التفسير العصبي والحسّي للمشهد'));
});

test('MagazineScreen shelf renders image-dominant full-bleed luminous covers with seamless .ad-mag-card-fade overlays', async () => {
  const progress = createInitialProgress('wife', true);

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('list', { name: 'أعداد المجلة' }));
  });

  // Pure unboxed portrait magazine covers sit directly on the silk canvas (no boxed card clutter or text-over-photo fades)
  assert.equal(document.querySelectorAll('[data-card-layout="boutique-rail"]').length, 21);
  assert.equal(document.querySelectorAll('.ad-mag-card-fade').length, 0);

  // Issue images point to bright sunlit assets rather than legacy dark night plates
  const coverSrcs = Array.from(document.querySelectorAll('img')).map((img) => img.getAttribute('src') ?? '');
  assert.ok(coverSrcs.some((src) => src.includes('light_love_whispers_')));
  assert.ok(coverSrcs.some((src) => src.includes('light_pearl_mask_')));
  assert.ok(coverSrcs.some((src) => src.includes('w24_eternal_renewal_')));
  assert.equal(coverSrcs.some((src) => src.includes('mag_issue_ember_')), false);

  // Inlaid rose-gold rings frame every shelf cover card cleanly and Fantasy filigree uses contrast-safe class
  assert.equal(document.querySelectorAll('.ad-ornate-card-ring').length, 24);
  assert.ok(document.querySelectorAll('.ad-filigree-photo').length >= 2);
});

test('Magazine readers apply museum frames, arabesque inner rings, and harmonious Silk/Candlelight fades without dark blockouts', async () => {
  const progress = createInitialProgress('wife', true);

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      initialIssueId="mag-04"
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  // Issue cover card renders unobstructed museum passe-partout frame + inset ring + bound spine
  await waitFor(() => {
    assert.ok(document.querySelector('.ad-cover-passepartout'));
    assert.ok(document.querySelector('.ad-ornate-card-ring'));
    assert.ok(document.querySelector('.ad-book-spine-edge'));
  });
  assert.equal(document.querySelector('[class*="bg-[#240615]"]'), null);
  assert.equal(document.querySelector('[class*="bg-[#2A0817]"]'), null);

  await enterFirstIssueChapter();

  // Wax-seal confession card renders engraved inner ring + zero dark blockouts
  for (let step = 0; step < 10; step++) {
    if (screen.queryByRole('button', { name: /اكشفي السرّ/ })) break;
    if (!stepToNextIssueChapter()) break;
  }
  assert.ok(document.querySelector('.ad-ornate-card-ring'));
  assert.equal(document.querySelector('[class*="bg-[#240615]"]'), null);

  // Switch into Fantasy scene reader and verify harmonized Stage 1 hero + sculpted folio bar
  fireEvent.click(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
  fireEvent.click(await screen.findByRole('button', { name: 'دخول باب الخيالات الزوجية المصوّرة' }));
  const openSceneBtns = await screen.findAllByRole('button', { name: /عيشي المشهد/ });
  fireEvent.click(openSceneBtns[0]);

  await waitFor(() => {
    assert.ok(document.querySelector('.ad-folio-bar'));
    assert.ok(document.querySelector('.ad-ornate-inner-frame'));
    assert.ok(document.querySelector('.ad-mag-card-top-fade'));
    assert.ok(document.querySelector('.ad-mag-card-fade'));
  });
  assert.equal(document.querySelector('[class*="bg-[#240615]"]'), null);
});

test('Magazine couture luxury pass: arched collector folio splash, book spine crease, spandrel arches, wax seal crest, meridian tracer, and diamond folio bar', async () => {
  const progress = createInitialProgress('wife', true);

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  // Welcome Splash renders arched collector's folio ensemble with book spine crease, crest, and spandrels
  assert.ok(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));
  assert.ok(document.querySelector('.ad-welcome-folio'));
  assert.ok(document.querySelector('.ad-welcome-arch-frame'));
  assert.ok(document.querySelector('.ad-book-spine-edge'));
  assert.ok(document.querySelector('.ad-welcome-crest'));
  assert.equal(document.querySelectorAll('.ad-filigree-spandrel').length, 2);

  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('list', { name: 'أعداد المجلة' }));
  });

  // Shelf renders bound spine creases across Fantasy showcase + Tonight showcase + 11 issue rail covers + 6 lab covers + 4 dossier covers + 1 single split
  assert.equal(document.querySelectorAll('.ad-book-spine-edge').length, 24);
  assert.ok(document.querySelectorAll('.ad-filigree-spandrel').length >= 4);

  // Open issue -> Card 1 cover renders spine crease, spandrels, passe-partout frame, and single primary entry action
  fireEvent.click(screen.getAllByRole('button', { name: /تصفّح العدد/ })[0]);
  await waitFor(() => {
    assert.ok(document.querySelector('.ad-book-spine-edge'));
    assert.ok(document.querySelector('.ad-cover-passepartout'));
    assert.ok(screen.getByRole('button', { name: 'دخول العدد' }));
  });
  assert.equal(screen.queryByRole('button', { name: 'فتح افتتاحية العدد' }), null);
  assert.equal(document.querySelectorAll('.ad-filigree-spandrel').length, 2);
  fireEvent.click(screen.getByRole('button', { name: 'دخول العدد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('region', { name: 'فهرس العدد' }));
    assert.ok(screen.getByRole('region', { name: 'افتتاحية العدد' }));
    assert.ok(document.querySelector('.ad-mag-illuminated-prose'));
  });
  assert.equal(screen.queryByRole('dialog'), null);

  // Toggle opening editorial collapse & re-expand cleanly
  const openingToggle = screen.getByRole('button', { name: /افتتاحية العدد/ });
  assert.equal(openingToggle.getAttribute('aria-expanded'), 'true');
  fireEvent.click(openingToggle);
  assert.equal(openingToggle.getAttribute('aria-expanded'), 'false');
  fireEvent.click(openingToggle);
  assert.equal(openingToggle.getAttribute('aria-expanded'), 'true');

  fireEvent.click(screen.getAllByRole('button', { name: 'العودة لغلاف العدد' })[0]);

  await enterFirstIssueChapter();

  // Returning to index from chapter starts with opening collapsed & highlights current chapter
  fireEvent.click(screen.getByRole('button', { name: 'فتح فهرس العدد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('region', { name: 'فهرس العدد' }));
    assert.equal(screen.getByRole('button', { name: /افتتاحية العدد/ }).getAttribute('aria-expanded'), 'false');
    assert.ok(screen.getByText('تقرئينه الآن'));
  });
  fireEvent.click(screen.getByRole('button', { name: /تقرئينه الآن/ }));
  await waitFor(() => {
    assert.ok(screen.getByRole('navigation', { name: 'التنقل داخل العدد' }));
  });

  // Advance to meridian map card -> verify constellation thread vector paths render inside atlas canvas
  for (let step = 0; step < 8; step++) {
    if (screen.queryByRole('tablist', { name: 'محطات الخريطة' })) break;
    if (!stepToNextIssueChapter()) break;
  }
  const meridianPath = document.querySelector('.ad-atlas-canvas svg path[vector-effect="non-scaling-stroke"]');
  assert.ok(meridianPath);

  // Advance to wax-seal confession card -> verify sculpted WaxSealCrest SVG renders and opens stationery letter
  for (let step = 0; step < 8; step++) {
    if (screen.queryByRole('button', { name: /اكشفي السرّ/ })) break;
    if (!stepToNextIssueChapter()) break;
  }
  assert.ok(document.querySelector('svg[viewBox="0 0 56 56"]'));
  fireEvent.click(screen.getByRole('button', { name: /اكشفي السرّ/ }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'إغلاق الرسالة' }));
  });
  fireEvent.click(screen.getByRole('button', { name: 'إغلاق الرسالة' }));

  // Switch into Fantasy scene reader -> verify couture Stage 1 framing, spine crease, illuminated drop-cap, and diamond folio dots
  fireEvent.click(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
  fireEvent.click(await screen.findByRole('button', { name: 'دخول باب الخيالات الزوجية المصوّرة' }));
  const openSceneBtns = await screen.findAllByRole('button', { name: /عيشي المشهد/ });
  fireEvent.click(openSceneBtns[0]);

  await waitFor(() => {
    assert.ok(document.querySelector('.ad-book-spine-edge'));
    assert.ok(document.querySelector('.ad-mag-illuminated-prose'));
    assert.ok(document.querySelector('.ad-folio-bar .rotate-45'));
  });
  assert.equal(document.querySelectorAll('.ad-filigree-spandrel').length, 2);
});

test('Transformative magazine data invariants: shackle breakers, desire compass, custom scene architect, rituals, 20 dossiers, and Awakening Mini-Series preserve sacred marital framing', () => {
  const bannedFraming = /فندق|غريبين|غريبان|عشيقين|أول لقاء/;
  const dualPlural = /أنتما|لكما|بينكما/;

  assert.equal(SHACKLE_BREAKERS.length, 8);
  for (const item of SHACKLE_BREAKERS) {
    assert.ok(item.deconstructionProseWife.length > 40);
    assert.ok(item.deconstructionProseHusband.length > 40);
    assert.notEqual(item.liberationWhisperWife, item.liberationWhisperHusband);
    const joined = [
      item.rootLabel,
      item.silentScriptWife,
      item.silentScriptHusband,
      item.deconstructionProseWife,
      item.deconstructionProseHusband,
      item.reclaimedIdentityWife,
      item.reclaimedIdentityHusband,
      item.somaticActionWife,
      item.somaticActionHusband,
      item.liberationWhisperWife,
      item.liberationWhisperHusband,
    ].join(' ');
    assert.equal(bannedFraming.test(joined), false, `Banned framing in shackle ${item.id}`);
    assert.equal(dualPlural.test(joined), false, `Dual plural pronoun in shackle ${item.id}`);
  }

  assert.equal(DESIRE_COMPASS_ITEMS.length, 24);
  const realms = new Set(DESIRE_COMPASS_ITEMS.map((d) => d.realm));
  assert.equal(realms.size, 6);
  for (const d of DESIRE_COMPASS_ITEMS) {
    assert.notEqual(d.ignitedScriptWife, d.ignitedScriptHusband);
    const joined = `${d.title} ${d.wifePerspective} ${d.husbandPerspective} ${d.ignitedScriptWife} ${d.ignitedScriptHusband}`;
    assert.equal(bannedFraming.test(joined), false, `Banned framing in desire ${d.id}`);
    assert.equal(dualPlural.test(joined), false, `Dual plural pronoun in desire ${d.id}`);
  }

  const blueprint = buildDesireBlueprint(
    { [DESIRE_COMPASS_ITEMS[0].id]: 'ignite', [DESIRE_COMPASS_ITEMS[1].id]: 'curious' },
    'wife'
  );
  assert.equal(blueprint.ignitedItems.length, 1);
  assert.equal(blueprint.curiousItems.length, 1);
  assert.ok(blueprint.combinedWhisper.includes('من خزنتي السرية'));

  const craftedWife = generateCustomAwakeningScene(
    { dynamic: 'queen_command', setting: 'amber_oil', lexicon: 'explicit_command', tempo: 'waves' },
    'wife'
  );
  const craftedHusband = generateCustomAwakeningScene(
    { dynamic: 'queen_command', setting: 'amber_oil', lexicon: 'explicit_command', tempo: 'waves' },
    'husband'
  );
  assert.ok(craftedWife.paragraphs.length >= 2);
  assert.notEqual(craftedWife.openingSpark, craftedHusband.openingSpark);
  assert.equal(bannedFraming.test(`${craftedWife.title} ${craftedWife.paragraphs.join(' ')}`), false);
  assert.equal(dualPlural.test(`${craftedWife.title} ${craftedWife.paragraphs.join(' ')}`), false);

  assert.equal(AWAKENING_RITUALS.length, 9);
  const momentum = getAwakeningMomentum({
    liberatedShackleIds: ['shk-initiation', 'shk-spectator'],
    desireVotes: { 'des-init-1': 'ignite', 'des-init-2': 'curious' },
    completedRitualIds: ['rit-1-mirror'],
    savedSceneSignatures: ['sig-1'],
  });
  assert.ok(momentum.percent > 0);
  assert.ok(momentum.stageLabel.length > 0);

  const allDossiers = [...SPECIAL_DOSSIERS, ...EXTRA_SPECIAL_DOSSIERS];
  assert.equal(allDossiers.length, 20);
  for (const d of allDossiers) {
    assert.ok(DOSSIER_CATEGORY_MAP[d.id], `Missing DOSSIER_CATEGORY_MAP entry for ${d.id}`);
  }

  assert.equal(AWAKENING_MINI_SERIES.episodes.length, 3);
  for (const ep of AWAKENING_MINI_SERIES.episodes) {
    const joined = `${ep.title} ${ep.herPov} ${ep.hisPov} ${ep.discussionPrompt}`;
    assert.equal(bannedFraming.test(joined), false, `Banned framing in awakening ep ${ep.id}`);
    assert.equal(dualPlural.test(joined), false, `Dual plural pronoun in awakening ep ${ep.id}`);
  }
  assert.equal(MARITAL_CONFESSIONS.length, 6);
  assert.equal(WHISPER_VAULT.length, 26);
});

test('MagazineScreen Transformation Studio supports Shackle Breaker, Desire Compass manifesto, Scene Architect, and 72h Ritual', async () => {
  const progress = createInitialProgress('wife', true);
  const discussed: string[] = [];

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      onDiscussInChat={(input) => {
        discussed.push(typeof input === 'string' ? input : input.text);
      }}
      motionEnabled={false}
    />
  );

  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('region', { name: 'مختبر التحرّر والخيال' }));
    assert.ok(screen.getByRole('region', { name: 'خزانة الملاحق الخاصة' }));
  });

  // Clicking a Transformation cover card directly on Issues screen opens dedicated screen on that lab
  fireEvent.click(screen.getByRole('button', { name: 'فتح بوصلة الرغبات في شاشة التحرّر والخيال' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
    assert.ok(screen.getByText(/بوصلة الرغبات السرية/));
  });
  fireEvent.click(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('region', { name: 'مختبر التحرّر والخيال' }));
  });

  // Open Transformation Studio dedicated screen starting on Shackle Breaker cover
  fireEvent.click(screen.getByRole('button', { name: 'فتح محرقة القيود في شاشة التحرّر والخيال' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
    assert.ok(screen.getByRole('tablist', { name: 'أدوات التحوّل والخيال' }));
    assert.ok(screen.getByRole('button', { name: 'حرْق القيد وكشف الحقيقة التحريرية' }));
  });

  // Lab 1: Shackle Breaker -> reveal prose & mark liberated
  fireEvent.click(screen.getByRole('button', { name: 'حرْق القيد وكشف الحقيقة التحريرية' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'أعلن تحرّري من هذا القيد' }));
  });
  fireEvent.click(screen.getByRole('button', { name: 'أعلن تحرّري من هذا القيد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'تحرّرتُ من هذا القيد ✓' }));
    assert.ok(screen.getByText('متحرّرة منه'));
  });

  // Lab 2: Desire Compass -> vote on desire cards & verify dynamic blueprint + chat share
  fireEvent.click(screen.getByRole('tab', { name: /بوصلة الرغبات/ }));
  await waitFor(() => {
    assert.ok(screen.getByText(/بوصلة الرغبات السرية/));
  });
  const igniteBtns = screen.getAllByRole('button', { name: 'يُشعلني فوراً' });
  fireEvent.click(igniteBtns[0]);
  await waitFor(() => {
    assert.ok(screen.getByText('أول ملامح خريطتكِ السرية'));
  });
  fireEvent.click(screen.getByRole('button', { name: 'مشاركة المختارات للدردشة' }));
  assert.equal(discussed.length, 1);

  // Lab 3: Scene Architect -> save crafted scene & share opening spark
  fireEvent.click(screen.getByRole('tab', { name: /مختبر المشهد/ }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'توليفة مفاجئة' }));
  });
  fireEvent.click(screen.getByRole('button', { name: 'حفظ هذا المشهد' }));
  await waitFor(() => {
    assert.ok(screen.getByText(/محفوظ في خزنتكِ/));
  });
  fireEvent.click(screen.getByRole('button', { name: 'إرسال البداية للدردشة' }));
  assert.equal(discussed.length, 2);

  // Lab 4: 72h Ritual -> switch day tab & complete ritual step
  fireEvent.click(screen.getByRole('tab', { name: /رحلة الـ ٧٢ ساعة/ }));
  await waitFor(() => {
    assert.ok(screen.getByRole('tablist', { name: 'مراحل تحدي التحول' }));
  });
  fireEvent.click(screen.getByRole('tab', { name: /اليوم ٢/ }));
  const completeBtns = screen.getAllByRole('button', { name: 'تثبيت إتمام الخطوة' });
  fireEvent.click(completeBtns[0]);
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'أتممتُ هذه الخطوة ✓' }));
  });
});

test('MagazineScreen surfaces 20 Special Dossiers, 26 whispers, and Dual-POV Awakening Mini-Series switcher', async () => {
  const progress = createInitialProgress('wife', true);

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      motionEnabled={false}
    />
  );

  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('region', { name: 'خزانة الملاحق الخاصة' }));
  });

  // Verify Dossiers boutique opens in a dedicated screen via عرض الكل, lists all 20 dossiers, and opens modal cleanly
  const dossiersSection = screen.getByRole('region', { name: 'خزانة الملاحق الخاصة' });
  const dossiersShowAll = Array.from(dossiersSection.querySelectorAll('button')).find((b) =>
    b.textContent?.includes('عرض الكل')
  );
  assert.ok(dossiersShowAll);
  fireEvent.click(dossiersShowAll);
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
    assert.ok(screen.getByText(/٢٠ ملفاً متخصّصاً/));
  });
  const fantasyTab = screen.getByRole('tab', { name: /خيال وأدوار/ });
  fireEvent.click(fantasyTab);
  await waitFor(() => {
    assert.ok(screen.getByText(/هندسة الخيال الجامح/));
  });
  fireEvent.click(screen.getByText(/هندسة الخيال الجامح/));
  await waitFor(() => {
    assert.ok(screen.getByRole('dialog', { name: /هندسة الخيال الجامح/ }));
  });
  fireEvent.click(screen.getByRole('button', { name: 'إغلاق' }));

  // Return from dedicated Dossiers screen to Issues shelf, then test direct shelf category launch & Tonight Salon
  fireEvent.click(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('region', { name: 'خزانة الملاحق الخاصة' }));
  });

  fireEvent.click(screen.getByRole('button', { name: 'فتح ملاحق تقنيات علمية +١٨ في شاشة الملاحق' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
    assert.equal(screen.getByRole('tab', { name: /تقنيات علمية/ }).getAttribute('aria-selected'), 'true');
  });
  fireEvent.click(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('region', { name: 'ليلة اليوم والهمسات' }));
  });

  // Switch to Tonight Salon dedicated screen -> verify 26-whisper vault count & Dual-POV Awakening Series switcher
  fireEvent.click(screen.getByRole('button', { name: 'فتح مقياس حرارة الليلة والهمسات' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'العودة لرف الأعداد' }));
    assert.ok(screen.getByText('٢٦ همسة'));
  });

  fireEvent.click(screen.getByText('ليلةُ سُقوطِ القِناع · غريبان في جناح الفندق'));
  await waitFor(() => {
    assert.ok(screen.getByRole('dialog', { name: AWAKENING_MINI_SERIES.title }));
    assert.ok(screen.getByRole('tablist', { name: 'اختيار السلسلة القصصية' }));
    assert.ok(screen.getAllByText('الاعتراف الصامت أمام المرآة').length >= 1);
  });

  // Switch POV inside Awakening series, then switch to Hotel series and verify episode resets cleanly
  fireEvent.click(screen.getByRole('button', { name: 'منظوره (هو)' }));
  fireEvent.click(screen.getByRole('button', { name: 'الحلقة التالية' }));
  await waitFor(() => {
    assert.ok(screen.getAllByText('كسر تأميم الصوت والأمر الأول').length >= 1);
  });

  fireEvent.click(screen.getByRole('tab', { name: 'غريبان في جناح الفندق' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('dialog', { name: 'غريبان في جناح الفندق' }));
    assert.ok(screen.getAllByText('النظرة الأولى في البهو').length >= 1);
  });
});

test('Magazine Interactive Somatic Body Map, Live Guided Night Cadence, and Desire Mirror work seamlessly', async () => {
  const bannedFraming = /فندق|غريبين|غريبان|عشيقين|أول لقاء/;
  const dualPlural = /أنتما|لكما|بينكما/;

  assert.equal(SOMATIC_BODY_ZONES.length, 8);
  for (const zone of SOMATIC_BODY_ZONES) {
    const joined = `${zone.label} ${zone.nervousSecretWife} ${zone.nervousSecretHusband} ${zone.whisperWife} ${zone.whisperHusband}`;
    assert.equal(bannedFraming.test(joined), false, `Banned framing in zone ${zone.id}`);
    assert.equal(dualPlural.test(joined), false, `Dual plural pronoun in zone ${zone.id}`);
  }

  assert.equal(LIVE_NIGHT_SESSIONS.length, 4);
  for (const sess of LIVE_NIGHT_SESSIONS) {
    assert.equal(sess.stages.length, 4);
    for (const st of sess.stages) {
      const joined = `${st.title} ${st.cueWife} ${st.cueHusband} ${st.whisperLine} ${st.safetyAnchor}`;
      assert.equal(bannedFraming.test(joined), false, `Banned framing in live stage ${st.id}`);
      assert.equal(dualPlural.test(joined), false, `Dual plural pronoun in live stage ${st.id}`);
    }
  }

  const mirror = synthesizeDesireMirror(
    {
      liberatedShackleIds: ['shk-initiation', 'shk-power-taboo'],
      desireVotes: { 'des-pow-1': 'ignite' },
      completedRitualIds: [],
      savedSceneSignatures: [],
    },
    createInitialInteractiveLabState()
  );
  assert.ok(mirror.archetypeTitleWife.length > 5);
  assert.equal(mirror.recommendedIssueId, 'mag-08');

  const progress = createInitialProgress('wife', true);
  const discussed: string[] = [];

  render(
    <MagazineScreen
      mode={GAME_MODES[0]}
      progress={progress}
      onBack={() => {}}
      onExplorePage={() => {}}
      onToggleFavoriteIssue={() => {}}
      onRevealScratch={() => {}}
      onSelectMoodChoice={() => {}}
      onDiscussInChat={(input) => {
        discussed.push(typeof input === 'string' ? input : input.text);
      }}
      motionEnabled={false}
    />
  );

  fireEvent.click(screen.getByRole('dialog', { name: 'غلاف مجلة ليالي الورد' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'فتح محرقة القيود في شاشة التحرّر والخيال' }));
  });

  fireEvent.click(screen.getByRole('button', { name: 'فتح محرقة القيود في شاشة التحرّر والخيال' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'كشف الوصفة الليلية' }));
  });

  // Expand Mirror Banner
  fireEvent.click(screen.getByRole('button', { name: 'كشف الوصفة الليلية' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'إرسال الوصفة للدردشة' }));
  });

  // Lab 5: Somatic Body Map
  fireEvent.click(screen.getByRole('tab', { name: /خريطة الجسد الحية/ }));
  await waitFor(() => {
    assert.ok(screen.getByText('خريطة الأعصاب والبؤر الحية'));
  });
  fireEvent.click(screen.getByRole('button', { name: 'بؤرة غمازتا أسفل الظهر' }));
  fireEvent.click(screen.getByRole('button', { name: 'شرارة فورية' }));
  fireEvent.click(screen.getByRole('button', { name: 'إرسال للدردشة' }));
  assert.equal(discussed.length, 1);

  // Lab 6: Live Guided Night Cadence & Silk Safe-Pause
  fireEvent.click(screen.getByRole('tab', { name: /وضع الليلة الحيّ/ }));
  await waitFor(() => {
    assert.ok(screen.getByRole('tablist', { name: 'اختيار جلسة الليلة الحية' }));
  });
  fireEvent.click(screen.getByRole('button', { name: /تهدئة فورية/ }));
  await waitFor(() => {
    assert.ok(screen.getByText(/توقّف «حرير» الآمن/));
  });
  fireEvent.click(screen.getByRole('button', { name: 'استئناف الجلسة بهدوء' }));
  await waitFor(() => {
    assert.ok(screen.getByRole('button', { name: 'بدء مؤقّت المرحلة' }));
  });
});


