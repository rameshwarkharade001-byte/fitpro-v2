import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react'
import { useToast } from './hooks/useToast'
import { useGymData } from './hooks/useGymData'
import { useDemoGymState } from './hooks/useDemoGymState'
import { decodeSharePassHash, formatDate, formatINR, getMemberStatus, openWhatsApp } from './lib/formatters'
import { FEATURE_FLAGS } from './lib/features'

import BootSplash from './components/ui/BootSplash'
import ToastContainer from './components/ui/ToastContainer'
import ConfirmModal from './components/ui/ConfirmModal'
import ErrorBoundary from './components/ui/ErrorBoundary'
import LandingPage from './components/landing/LandingPage'
import AuthModal from './components/landing/AuthModal'
import LegalPage from './components/legal/LegalPage'
import GymSetup from './components/onboarding/GymSetup'
import PendingApprovalScreen from './components/onboarding/PendingApprovalScreen'
import ResetPasswordScreen from './components/onboarding/ResetPasswordScreen'
import AppHeader from './components/layout/AppHeader'
import BottomNav from './components/layout/BottomNav'
import Members from './components/members/Members'
import MemberFormModal from './components/members/MemberFormModal'
import MemberPassModal from './components/members/MemberPassModal'
import MemberProfileModal from './components/members/MemberProfileModal'
import PublicPassView from './components/members/PublicPassView'
import Finance from './components/finance/Finance'
import ReceiptModal from './components/finance/ReceiptModal'
import CollectFeeModal from './components/finance/CollectFeeModal'
import QuickCollectModal from './components/finance/QuickCollectModal'
import WorkoutDietModal from './components/tools/WorkoutDietModal'
import GymTools from './components/tools/GymTools'

const Dashboard = lazy(() => import('./components/dashboard/Dashboard'))
const QRScanner = lazy(() => import('./components/scanner/QRScanner'))

function TabFallback() {
  return (
    <div className="gym-card rounded-3xl p-10 text-center space-y-2 animate-pulse">
      <div className="w-24 h-2.5 bg-white/10 rounded-full mx-auto" />
      <p className="text-xs font-mono text-zinc-400">LOADING MODULE…</p>
    </div>
  )
}

function WorkspaceShell({ gymState, showToast, toasts, dismissToast, isDemo = false, onExitDemo, onCreateRealAccount }) {
  const [tab, setTab] = useState('dashboard')
  const [membersPresetFilter, setMembersPresetFilter] = useState('all')
  const [membersNavKey, setMembersNavKey] = useState(0)

  // Modals
  const [memberForm, setMemberForm] = useState({ open: false, member: null, prefill: null, leadId: null })
  const [collectTarget, setCollectTarget] = useState(null)
  const [quickCollectOpen, setQuickCollectOpen] = useState(false)
  const [passMember, setPassMember] = useState(null)
  const [profileMember, setProfileMember] = useState(null)
  const [receiptData, setReceiptData] = useState(null)
  const [workoutModal, setWorkoutModal] = useState({ open: false, member: null })
  const [confirmState, setConfirmState] = useState(null)
  const [confirmLoading, setConfirmLoading] = useState(false)

  const memberLimitInfo = useMemo(() => {
    if (!FEATURE_FLAGS.enforceMemberLimit) return null
    const limit = Number.isFinite(Number(gymState.memberLimit))
      ? Number(gymState.memberLimit)
      : FEATURE_FLAGS.freeTierMemberLimit
    const tier = gymState.planTier || 'free'
    const count = gymState.members.length
    return {
      count,
      limit,
      tier,
      atLimit: count >= limit,
    }
  }, [gymState.memberLimit, gymState.planTier, gymState.members.length])

  const alertMembers = useMemo(() => {
    return gymState.members
      .filter((m) => {
        const st = getMemberStatus(m, gymState.memberPauses[m.id])
        return st.key !== 'active' && st.key !== 'paused'
      })
      .sort((a, b) => getMemberStatus(a).days - getMemberStatus(b).days)
  }, [gymState.members, gymState.memberPauses])

  function handleSendReminder(member) {
    const st = getMemberStatus(member, gymState.memberPauses[member.id])
    const gymName = gymState.gym?.gym_name || 'FITPRO Gym'
    const upi = gymState.gym?.upi_id
    const text =
      st.key === 'expired'
        ? `Hello ${member.full_name} 👋,\n\nYour membership at *${gymName}* expired on *${formatDate(member.expiry_date)}*. Please renew (*${formatINR(member.fee_amount)}*) to reactivate your QR gate pass.${upi ? `\n\n💳 Pay via UPI: *${upi}*` : ''}\n\nSee you back on the floor! 💪`
        : `Hello ${member.full_name} 👋,\n\nYour gym fee of *${formatINR(member.fee_amount)}* at *${gymName}* is due (Expiry: *${formatDate(member.expiry_date)}*).${upi ? `\n\n💳 Pay easily via UPI: *${upi}*` : ''}\n\nThank you! 💪`

    openWhatsApp(member.phone, text)
    gymState.recordReminderSent(member.id)
    showToast(`WhatsApp reminder opened for ${member.full_name}`, 'success')
  }

  function openCollectFeeModal(member) {
    setCollectTarget(member)
  }

  async function handleConfirmCollectFee({ amount, monthsAdded, paymentMode, balanceDue }) {
    if (!collectTarget) return { error: 'No member selected' }
    const res = await gymState.recordPayment(collectTarget, { amount, monthsAdded, paymentMode, balanceDue })
    if (res?.payment) {
      setReceiptData({
        payment: res.payment,
        member: res.member,
        newExpiry: res.newExpiry,
        paymentMode: res.paymentMode,
        balanceDue: res.balanceDue,
      })
    }
    return res
  }

  function requestDeleteMember(member) {
    setConfirmState({
      title: 'Delete Member Permanently?',
      message: `Delete ${member.full_name} (${member.phone}) along with all linked payment receipts and attendance records? This cannot be undone.`,
      confirmLabel: 'Delete Permanently',
      variant: 'danger',
      onConfirm: async () => {
        setConfirmLoading(true)
        await gymState.deleteMember(member)
        setConfirmLoading(false)
        setConfirmState(null)
      },
    })
  }

  function requestDeleteExpense(expense) {
    setConfirmState({
      title: 'Delete Expense?',
      message: `Remove "${expense.title}" (${formatINR(expense.amount)}) from cashflow?`,
      confirmLabel: 'Delete',
      variant: 'danger',
      onConfirm: async () => {
        setConfirmLoading(true)
        await gymState.deleteExpense(expense)
        setConfirmLoading(false)
        setConfirmState(null)
      },
    })
  }

  async function handleSaveMember(payload) {
    if (memberForm.member) {
      return gymState.updateMember(memberForm.member.id, payload)
    }
    const res = await gymState.addMember(payload)
    if (!res?.error && memberForm.leadId) {
      await gymState.deleteEnquiry(memberForm.leadId, { silent: true })
    }
    return res
  }

  function handleConvertLead(enquiry) {
    setMemberForm({
      open: true,
      member: null,
      prefill: { full_name: enquiry.full_name, phone: enquiry.phone },
      leadId: enquiry.id,
    })
  }

  function handleNavigate(nextTab) {
    if (nextTab === 'members') {
      setMembersPresetFilter('all')
      setMembersNavKey((k) => k + 1)
    }
    setTab(nextTab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleOpenPendingDues() {
    setMembersPresetFilter('expiring')
    setMembersNavKey((k) => k + 1)
    setTab('members')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-dvh bg-[#0A0A0C] text-white relative overflow-x-clip pb-28 md:pb-12">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[min(860px,120vw)] h-[240px] bg-[radial-gradient(ellipse_at_top,rgba(255,85,0,0.08),transparent_72%)] blur-3xl -z-10" />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {isDemo && (
        <div className="bg-[#A3E635]/12 border-b border-[#A3E635]/30 px-3 py-2 text-[11px] font-mono text-[#E5F9B8]">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-[#A3E635]">● SAFE DEMO PREVIEW</strong> — Sample in-memory data{memberLimitInfo ? ` (${memberLimitInfo.count}/${memberLimitInfo.limit} Free slots used)` : ' (open testing mode)'}. Zero live DB writes.
            </span>
            <div className="flex items-center gap-2">
              {onCreateRealAccount && (
                <button
                  type="button"
                  onClick={onCreateRealAccount}
                  className="px-2.5 py-1 rounded-lg bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] font-bold uppercase text-[10px] transition"
                >
                  Create Account
                </button>
              )}
              <button
                type="button"
                onClick={onExitDemo}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold uppercase text-[10px] transition"
              >
                Exit Demo
              </button>
            </div>
          </div>
        </div>
      )}

      <AppHeader
        gym={gymState.gym}
        tab={tab}
        setTab={handleNavigate}
        isDemo={isDemo}
        dataLoading={gymState.dataLoading}
        onRefresh={gymState.refreshData}
        onSignOut={isDemo ? onExitDemo : gymState.signOut}
        alertMembers={alertMembers}
        remindersSent={gymState.remindersSent}
        onSendReminder={handleSendReminder}
        onCollectFee={openCollectFeeModal}
      />

      <main className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-5 sm:pt-6">
        {tab === 'dashboard' && (
          <ErrorBoundary key="err-dashboard">
            <Suspense fallback={<TabFallback />}>
              <Dashboard
                gym={gymState.gym}
                members={gymState.members}
                todayAttendance={gymState.todayAttendance}
                payments={gymState.payments}
                expenses={gymState.expenses}
                enquiries={gymState.enquiries}
                remindersSent={gymState.remindersSent}
                onNavigate={handleNavigate}
                onOpenAddMember={() => setMemberForm({ open: true, member: null, prefill: null, leadId: null })}
                onOpenQuickCollect={() => setQuickCollectOpen(true)}
                onOpenPendingDues={handleOpenPendingDues}
                onCollectFee={openCollectFeeModal}
                onSendReminder={handleSendReminder}
                onOpenReceipt={setReceiptData}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {tab === 'members' && (
          <Members
            key={`members-${membersNavKey}-${membersPresetFilter}`}
            gym={gymState.gym}
            members={gymState.members}
            todayAttendance={gymState.todayAttendance}
            recentAttendance={gymState.recentAttendance}
            memberPlans={gymState.memberPlans}
            memberPauses={gymState.memberPauses}
            memberLimitInfo={memberLimitInfo}
            initialStatusFilter={membersPresetFilter}
            onAddMember={() => setMemberForm({ open: true, member: null, prefill: null, leadId: null })}
            onEditMember={(m) => setMemberForm({ open: true, member: m, prefill: null, leadId: null })}
            onDeleteMember={requestDeleteMember}
            onMarkPresent={gymState.markPresent}
            onCheckOut={gymState.checkOutMember}
            onCollectFee={openCollectFeeModal}
            onShowPass={setPassMember}
            onSendReminder={handleSendReminder}
            onOpenProfile={setProfileMember}
            onOpenWorkoutBuilder={(m) => setWorkoutModal({ open: true, member: m })}
            showToast={showToast}
          />
        )}

        {tab === 'scanner' && (
          <ErrorBoundary key="err-scanner">
            <Suspense fallback={<TabFallback />}>
              <QRScanner
                members={gymState.members}
                todayAttendance={gymState.todayAttendance}
                memberPauses={gymState.memberPauses}
                onMarkPresent={gymState.markPresent}
                onCheckOut={gymState.checkOutMember}
                onCollectFee={openCollectFeeModal}
                onSendReminder={handleSendReminder}
                showToast={showToast}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {tab === 'finance' && (
          <Finance
            gym={gymState.gym}
            members={gymState.members}
            payments={gymState.payments}
            paymentMeta={gymState.paymentMeta}
            expenses={gymState.expenses}
            enquiries={gymState.enquiries}
            onAddExpense={gymState.addExpense}
            onDeleteExpense={requestDeleteExpense}
            onAddEnquiry={gymState.addEnquiry}
            onDeleteEnquiry={gymState.deleteEnquiry}
            onConvertLead={handleConvertLead}
            onOpenReceipt={setReceiptData}
            showToast={showToast}
          />
        )}

        {tab === 'tools' && (
          <GymTools
            key={`${gymState.gym?.id}-${gymState.gym?.gym_name}-${gymState.gym?.upi_id}-${gymState.gymExtras?.phone}`}
            gym={gymState.gym}
            gymExtras={gymState.gymExtras}
            members={gymState.members}
            payments={gymState.payments}
            expenses={gymState.expenses}
            enquiries={gymState.enquiries}
            todayAttendance={gymState.todayAttendance}
            onUpdateGymProfile={gymState.updateGymProfile}
            onOpenWorkoutBuilder={(m) => setWorkoutModal({ open: true, member: m || null })}
            showToast={showToast}
          />
        )}
      </main>

      <BottomNav tab={tab} setTab={handleNavigate} alertCount={alertMembers.length} />

      <QuickCollectModal
        open={quickCollectOpen}
        members={gymState.members}
        onClose={() => setQuickCollectOpen(false)}
        onSelectMember={openCollectFeeModal}
        onAddMember={() => setMemberForm({ open: true, member: null, prefill: null, leadId: null })}
      />

      <CollectFeeModal
        member={collectTarget}
        gym={gymState.gym}
        onClose={() => setCollectTarget(null)}
        onConfirm={handleConfirmCollectFee}
      />

      <MemberFormModal
        open={memberForm.open}
        initialMember={memberForm.member}
        prefill={memberForm.prefill}
        pauseInfo={memberForm.member ? gymState.memberPauses[memberForm.member.id] : null}
        memberLimitInfo={memberLimitInfo}
        onToggleFreeze={gymState.toggleFreezeMember}
        onClose={() => setMemberForm({ open: false, member: null, prefill: null, leadId: null })}
        onSave={handleSaveMember}
      />

      <MemberPassModal
        member={passMember}
        gym={gymState.gym}
        pauseInfo={passMember ? gymState.memberPauses[passMember.id] : null}
        assignedPlan={passMember ? gymState.memberPlans[passMember.id] : null}
        onClose={() => setPassMember(null)}
        showToast={showToast}
      />

      <MemberProfileModal
        member={profileMember}
        gym={gymState.gym}
        assignedPlan={profileMember ? gymState.memberPlans[profileMember.id] : null}
        onClose={() => setProfileMember(null)}
        onOpenWorkoutBuilder={(m) => setWorkoutModal({ open: true, member: m })}
        showToast={showToast}
      />

      <ReceiptModal
        data={receiptData}
        gym={gymState.gym}
        extras={gymState.gymExtras}
        onClose={() => setReceiptData(null)}
        showToast={showToast}
      />

      <WorkoutDietModal
        open={workoutModal.open}
        member={workoutModal.member}
        gym={gymState.gym}
        existingPlan={workoutModal.member ? gymState.memberPlans[workoutModal.member.id] : null}
        onSavePlan={gymState.assignMemberPlan}
        onClose={() => setWorkoutModal({ open: false, member: null })}
        showToast={showToast}
      />

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        variant={confirmState?.variant}
        loading={confirmLoading}
        onConfirm={() => confirmState?.onConfirm?.()}
        onCancel={() => !confirmLoading && setConfirmState(null)}
      />
    </div>
  )
}

function DemoWorkspace({ showToast, toasts, dismissToast, onExit, onCreateRealAccount }) {
  const demoState = useDemoGymState({ showToast, onExit })
  return (
    <WorkspaceShell
      gymState={demoState}
      showToast={showToast}
      toasts={toasts}
      dismissToast={dismissToast}
      isDemo
      onExitDemo={onExit}
      onCreateRealAccount={onCreateRealAccount}
    />
  )
}

export default function App() {
  const { toasts, showToast, dismissToast } = useToast()
  const gymState = useGymData({ showToast })

  const [routePath, setRoutePath] = useState(() => window.location.pathname || '/')
  const [publicPass] = useState(() =>
    window.location.pathname === '/pass' ? decodeSharePassHash() : null
  )
  const [booting, setBooting] = useState(true)
  const [authModal, setAuthModal] = useState({ open: false, mode: 'signin' })

  const navigatePath = useCallback((nextPath) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath)
    }
    setRoutePath(nextPath)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  useEffect(() => {
    const onPopState = () => setRoutePath(window.location.pathname || '/')
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 950)
    return () => clearTimeout(timer)
  }, [])

  // Public shareable read-only pass (zero auth / zero DB access / zero PII)
  if (publicPass) {
    return <PublicPassView passData={publicPass} />
  }

  // Legal routes render immediately with no auth wall or 404
  if (routePath === '/privacy') {
    return <LegalPage type="privacy" onNavigate={navigatePath} />
  }
  if (routePath === '/terms') {
    return <LegalPage type="terms" onNavigate={navigatePath} />
  }

  // Isolated in-memory Demo Mode for portfolio reviewers (zero Supabase calls)
  if (routePath === '/demo') {
    return (
      <DemoWorkspace
        showToast={showToast}
        toasts={toasts}
        dismissToast={dismissToast}
        onExit={() => navigatePath('/')}
        onCreateRealAccount={() => {
          navigatePath('/')
          setAuthModal({ open: true, mode: 'signup' })
        }}
      />
    )
  }

  if (booting || !gymState.authReady) {
    return <BootSplash />
  }

  // MUST intercept PASSWORD_RECOVERY BEFORE Dashboard / GymSetup!
  if (gymState.isPasswordRecovery) {
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <ResetPasswordScreen
          hasSession={Boolean(gymState.session)}
          onUpdatePassword={gymState.completePasswordReset}
          onCancel={gymState.signOut}
        />
      </>
    )
  }

  if (!gymState.session) {
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <LandingPage
          onOpenAuth={(mode = 'signin') => setAuthModal({ open: true, mode })}
          onNavigate={navigatePath}
          onOpenDemo={() => navigatePath('/demo')}
        />
        <AuthModal
          open={authModal.open}
          initialMode={authModal.mode}
          onClose={() => setAuthModal((a) => ({ ...a, open: false }))}
          showToast={showToast}
        />
      </>
    )
  }

  if (!gymState.gym) {
    if (gymState.gymLoading) return <BootSplash />
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <GymSetup
          userEmail={gymState.session?.user?.email}
          onCreateGym={gymState.createGym}
          onSignOut={gymState.signOut}
        />
      </>
    )
  }

  // Enforce workspace onboarding approval gate only when FEATURE_FLAGS.enforceApprovalGate is enabled
  if (FEATURE_FLAGS.enforceApprovalGate && !gymState.isApproved) {
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <PendingApprovalScreen
          gym={gymState.gym}
          userEmail={gymState.session?.user?.email}
          approvalStatus={gymState.approvalStatus}
          planTier={gymState.planTier}
          memberLimit={gymState.memberLimit}
          onRefresh={gymState.refreshGym}
          onOpenDemo={() => navigatePath('/demo')}
          onSignOut={gymState.signOut}
        />
      </>
    )
  }

  return (
    <WorkspaceShell
      gymState={gymState}
      showToast={showToast}
      toasts={toasts}
      dismissToast={dismissToast}
    />
  )
}
