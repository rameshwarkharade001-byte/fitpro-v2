import { useState, useEffect, useMemo, lazy, Suspense } from 'react'
import { useToast } from './hooks/useToast'
import { useGymData } from './hooks/useGymData'
import { formatDate, formatINR, getMemberStatus, openWhatsApp } from './lib/formatters'

import BootSplash from './components/ui/BootSplash'
import ToastContainer from './components/ui/ToastContainer'
import ConfirmModal from './components/ui/ConfirmModal'
import ErrorBoundary from './components/ui/ErrorBoundary'
import LandingPage from './components/landing/LandingPage'
import AuthModal from './components/landing/AuthModal'
import GymSetup from './components/onboarding/GymSetup'
import AppHeader from './components/layout/AppHeader'
import BottomNav from './components/layout/BottomNav'
import Members from './components/members/Members'
import MemberFormModal from './components/members/MemberFormModal'
import MemberPassModal from './components/members/MemberPassModal'
import MemberProfileModal from './components/members/MemberProfileModal'
import Finance from './components/finance/Finance'
import ReceiptModal from './components/finance/ReceiptModal'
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

export default function App() {
  const { toasts, showToast, dismissToast } = useToast()
  const gymState = useGymData({ showToast })

  const [booting, setBooting] = useState(true)
  const [authModal, setAuthModal] = useState({ open: false, mode: 'signin' })
  const [tab, setTab] = useState('dashboard')
  const [membersPresetFilter, setMembersPresetFilter] = useState('all')
  const [membersNavKey, setMembersNavKey] = useState(0)

  // Modals
  const [memberForm, setMemberForm] = useState({ open: false, member: null, prefill: null, leadId: null })
  const [quickCollectOpen, setQuickCollectOpen] = useState(false)
  const [passMember, setPassMember] = useState(null)
  const [profileMember, setProfileMember] = useState(null)
  const [receiptData, setReceiptData] = useState(null)
  const [workoutModal, setWorkoutModal] = useState({ open: false, member: null })
  const [confirmState, setConfirmState] = useState(null)
  const [confirmLoading, setConfirmLoading] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 950)
    return () => clearTimeout(timer)
  }, [])

  const alertMembers = useMemo(() => {
    return gymState.members
      .filter((m) => getMemberStatus(m).key !== 'active')
      .sort((a, b) => getMemberStatus(a).days - getMemberStatus(b).days)
  }, [gymState.members])

  function handleSendReminder(member) {
    const st = getMemberStatus(member)
    const gymName = gymState.gym?.gym_name || 'FitPro Gym'
    const upi = gymState.gym?.upi_id
    const text =
      st.key === 'expired'
        ? `Hello ${member.full_name} 👋,\n\nYour membership at *${gymName}* expired on *${formatDate(member.expiry_date)}*. Please renew (*${formatINR(member.fee_amount)}*) to reactivate your QR gate pass.${upi ? `\n\n💳 Pay via UPI: *${upi}*` : ''}\n\nSee you back on the floor! 💪`
        : `Hello ${member.full_name} 👋,\n\nYour gym fee of *${formatINR(member.fee_amount)}* at *${gymName}* is due (Expiry: *${formatDate(member.expiry_date)}*).${upi ? `\n\n💳 Pay easily via UPI: *${upi}*` : ''}\n\nThank you! 💪`

    openWhatsApp(member.phone, text)
    gymState.recordReminderSent(member.id)
    showToast(`WhatsApp reminder opened for ${member.full_name}`, 'success')
  }

  function requestCollectFee(member) {
    const months = Number(member.plan_months || 1)
    setConfirmState({
      title: 'Confirm Fee Collection',
      message: `Collect ${formatINR(member.fee_amount)} from ${member.full_name}? Their pass will auto-extend by ${months} month${months > 1 ? 's' : ''} and open a digital receipt.`,
      confirmLabel: `Collect ${formatINR(member.fee_amount)}`,
      variant: 'orange',
      onConfirm: async () => {
        setConfirmLoading(true)
        const res = await gymState.recordPayment(member)
        setConfirmLoading(false)
        setConfirmState(null)
        if (res?.payment) {
          setReceiptData({
            payment: res.payment,
            member: res.member,
            newExpiry: res.newExpiry,
          })
        }
      },
    })
  }

  function requestDeleteMember(member) {
    setConfirmState({
      title: 'Remove Member Pass?',
      message: `Delete ${member.full_name} (${member.phone}) permanently? This cannot be undone.`,
      confirmLabel: 'Delete',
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

  if (booting || !gymState.authReady) {
    return <BootSplash />
  }

  if (!gymState.session) {
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <LandingPage onOpenAuth={(mode = 'signin') => setAuthModal({ open: true, mode })} />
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

  return (
    <div className="min-h-dvh bg-[#0A0A0C] text-white relative overflow-x-clip pb-28 md:pb-12">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[min(860px,120vw)] h-[240px] bg-[radial-gradient(ellipse_at_top,rgba(255,85,0,0.08),transparent_72%)] blur-3xl -z-10" />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <AppHeader
        gym={gymState.gym}
        tab={tab}
        setTab={handleNavigate}
        dataLoading={gymState.dataLoading}
        onRefresh={gymState.refreshData}
        onSignOut={gymState.signOut}
        alertMembers={alertMembers}
        remindersSent={gymState.remindersSent}
        onSendReminder={handleSendReminder}
        onCollectFee={requestCollectFee}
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
                onCollectFee={requestCollectFee}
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
            memberPlans={gymState.memberPlans}
            initialStatusFilter={membersPresetFilter}
            onAddMember={() => setMemberForm({ open: true, member: null, prefill: null, leadId: null })}
            onEditMember={(m) => setMemberForm({ open: true, member: m, prefill: null, leadId: null })}
            onDeleteMember={requestDeleteMember}
            onMarkPresent={gymState.markPresent}
            onCollectFee={requestCollectFee}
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
                onMarkPresent={gymState.markPresent}
                onCollectFee={requestCollectFee}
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
        onSelectMember={requestCollectFee}
        onAddMember={() => setMemberForm({ open: true, member: null, prefill: null, leadId: null })}
      />

      <MemberFormModal
        open={memberForm.open}
        initialMember={memberForm.member}
        prefill={memberForm.prefill}
        onClose={() => setMemberForm({ open: false, member: null, prefill: null, leadId: null })}
        onSave={handleSaveMember}
      />

      <MemberPassModal
        member={passMember}
        gym={gymState.gym}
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
