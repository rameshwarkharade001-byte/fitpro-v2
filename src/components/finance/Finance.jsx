import { useState, useMemo } from 'react'
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ReceiptText,
  UserPlus,
  MessageCircle,
  Trash2,
  Download,
  Search,
  Plus,
  ArrowRight,
  IndianRupee,
} from 'lucide-react'
import {
  exportToCSV,
  formatDate,
  formatINR,
  getPaymentDateValue,
  getReceiptNumber,
  getTodayISO,
  openWhatsApp,
} from '../../lib/formatters'
import { EXPENSE_SUGGESTIONS } from '../../lib/constants'
import EmptyState from '../ui/EmptyState'

const SUBTABS = [
  { id: 'payments', label: 'Payments', shortLabel: 'Payments' },
  { id: 'expenses', label: 'Expenses', shortLabel: 'Expenses' },
  { id: 'leads', label: 'Walk-in Leads', shortLabel: 'Leads' },
]

export default function Finance({
  gym,
  members,
  payments,
  expenses,
  enquiries,
  onAddExpense,
  onDeleteExpense,
  onAddEnquiry,
  onDeleteEnquiry,
  onConvertLead,
  onOpenReceipt,
  showToast,
}) {
  const [subTab, setSubTab] = useState('payments')
  const [paySearch, setPaySearch] = useState('')
  const [newExpense, setNewExpense] = useState({ title: '', amount: '', expense_date: getTodayISO() })
  const [newEnquiry, setNewEnquiry] = useState({ full_name: '', phone: '', notes: '' })
  const [savingExpense, setSavingExpense] = useState(false)
  const [savingLead, setSavingLead] = useState(false)

  const totalIncome = useMemo(() => payments.reduce((sum, p) => sum + Number(p.amount || 0), 0), [payments])
  const totalExpense = useMemo(() => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0), [expenses])
  const netProfit = totalIncome - totalExpense

  const memberById = useMemo(() => {
    const map = {}
    members.forEach((m) => { map[m.id] = m })
    return map
  }, [members])

  const filteredPayments = useMemo(() => {
    const q = paySearch.trim().toLowerCase()
    if (!q) return payments
    return payments.filter((p, idx) => {
      const m = memberById[p.member_id]
      const rec = getReceiptNumber(p, idx).toLowerCase()
      return (
        (m?.full_name || '').toLowerCase().includes(q) ||
        (m?.phone || '').includes(q) ||
        rec.includes(q)
      )
    })
  }, [payments, paySearch, memberById])

  async function handleExpenseSubmit(e) {
    e.preventDefault()
    if (!newExpense.title.trim() || Number(newExpense.amount) <= 0) {
      showToast?.('Enter a valid expense title and amount.', 'error')
      return
    }
    setSavingExpense(true)
    const res = await onAddExpense(newExpense)
    setSavingExpense(false)
    if (!res?.error) {
      setNewExpense({ title: '', amount: '', expense_date: getTodayISO() })
    }
  }

  async function handleLeadSubmit(e) {
    e.preventDefault()
    const cleanPhone = newEnquiry.phone.replace(/\D/g, '')
    if (!newEnquiry.full_name.trim() || cleanPhone.length < 10) {
      showToast?.('Enter lead name and valid 10-digit phone.', 'error')
      return
    }
    setSavingLead(true)
    const res = await onAddEnquiry({ ...newEnquiry, phone: cleanPhone.slice(-10) })
    setSavingLead(false)
    if (!res?.error) {
      setNewEnquiry({ full_name: '', phone: '', notes: '' })
    }
  }

  function exportPayments() {
    exportToCSV(
      `${(gym?.gym_name || 'FitPro').replace(/\s+/g, '-')}-Payments.csv`,
      [
        { key: 'receipt', label: 'Receipt No' },
        { key: 'date', label: 'Date' },
        { key: 'member', label: 'Member Name' },
        { key: 'phone', label: 'Phone' },
        { key: 'months', label: 'Months Added' },
        { key: 'amount', label: 'Amount (INR)' },
      ],
      payments.map((p, idx) => {
        const m = memberById[p.member_id]
        return {
          receipt: getReceiptNumber(p, idx),
          date: getPaymentDateValue(p),
          member: m?.full_name || 'Member',
          phone: m?.phone || '',
          months: p.months_added || 1,
          amount: p.amount,
        }
      })
    )
    showToast?.('Payment ledger exported to CSV!', 'success')
  }

  function exportExpenses() {
    exportToCSV(
      `${(gym?.gym_name || 'FitPro').replace(/\s+/g, '-')}-Expenses.csv`,
      [
        { key: 'date', label: 'Date' },
        { key: 'title', label: 'Expense Title' },
        { key: 'amount', label: 'Amount (INR)' },
      ],
      expenses.map((e) => ({
        date: e.expense_date || '',
        title: e.title,
        amount: e.amount,
      }))
    )
    showToast?.('Expenses exported to CSV!', 'success')
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">Finance &amp; Leads</h2>
          <p className="text-xs text-zinc-400">Payment ledger, receipts, gym expenses &amp; walk-in CRM</p>
        </div>
      </div>

      {/* Profit Summary Cards */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="glass-card rounded-2xl p-3 sm:p-4 min-w-0">
          <p className="text-[10px] sm:text-xs text-emerald-400 font-semibold flex items-center gap-1 truncate">
            <TrendingUp size={13} className="shrink-0" /> Revenue
          </p>
          <p className="text-base sm:text-2xl font-extrabold text-white tabular-nums mt-1 truncate">
            {formatINR(totalIncome, { compact: totalIncome >= 100000 })}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-3 sm:p-4 min-w-0">
          <p className="text-[10px] sm:text-xs text-rose-400 font-semibold flex items-center gap-1 truncate">
            <TrendingDown size={13} className="shrink-0" /> Expenses
          </p>
          <p className="text-base sm:text-2xl font-extrabold text-white tabular-nums mt-1 truncate">
            {formatINR(totalExpense, { compact: totalExpense >= 100000 })}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-3 sm:p-4 min-w-0">
          <p className="text-[10px] sm:text-xs text-cyan-400 font-semibold flex items-center gap-1 truncate">
            <Wallet size={13} className="shrink-0" /> Net Profit
          </p>
          <p className={`text-base sm:text-2xl font-extrabold tabular-nums mt-1 truncate ${netProfit >= 0 ? 'text-white' : 'text-rose-400'}`}>
            {formatINR(netProfit, { compact: Math.abs(netProfit) >= 100000 })}
          </p>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-[#121724] border border-white/8 p-1 rounded-2xl">
        {SUBTABS.map((t) => {
          const active = subTab === t.id
          const count = t.id === 'payments' ? payments.length : t.id === 'expenses' ? expenses.length : enquiries.length
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`py-2 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 truncate ${
                active
                  ? 'bg-orange-500 text-[#090b10] shadow-md shadow-orange-500/20'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <span className="sm:hidden">{t.shortLabel}</span>
              <span className="hidden sm:inline truncate">{t.label}</span>
              <span className={`text-[10px] font-mono px-1.5 rounded-md ${active ? 'bg-black/20 text-[#090b10]' : 'bg-white/6 text-zinc-400'}`}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* PAYMENTS HISTORY */}
      {subTab === 'payments' && (
        <section className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={paySearch}
                onChange={(e) => setPaySearch(e.target.value)}
                placeholder="Search by member name, phone or receipt #..."
                className="w-full input-dark rounded-xl pl-9 pr-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={exportPayments}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-xs font-semibold transition"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>

          {filteredPayments.length === 0 ? (
            <EmptyState
              icon={<ReceiptText size={22} />}
              title="No payments found"
              description="Record a member payment to see full history and instant PDF receipts."
            />
          ) : (
            <div className="space-y-2">
              {filteredPayments.map((p, idx) => {
                const mem = memberById[p.member_id]
                const recNo = getReceiptNumber(p, idx)
                return (
                  <div
                    key={p.id || idx}
                    className="flex items-center justify-between gap-3 bg-[#151b2a]/85 border border-white/6 rounded-2xl p-3.5 hover:border-white/15 transition"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-bold text-white truncate">{mem?.full_name || 'Member Payment'}</p>
                      <p className="text-[11px] font-mono text-zinc-400 truncate">
                        #{recNo} • {formatDate(getPaymentDateValue(p))} • {p.months_added || 1}m plan
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-sm sm:text-base font-extrabold text-emerald-400 tabular-nums">
                        {formatINR(p.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenReceipt({ payment: p, member: mem, receiptNo: recNo })}
                        className="px-2.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold transition whitespace-nowrap"
                      >
                        Receipt
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* EXPENSES (Mobile overflow bug FIXED!) */}
      {subTab === 'expenses' && (
        <div className="space-y-4">
          <form onSubmit={handleExpenseSubmit} className="glass-card rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-rose-400 flex items-center gap-1.5">
                <IndianRupee size={14} /> Add Gym Expense
              </h3>
              <button
                type="button"
                onClick={exportExpenses}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-white transition"
              >
                <Download size={12} /> CSV
              </button>
            </div>

            {/* Quick preset chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {EXPENSE_SUGGESTIONS.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setNewExpense((prev) => ({ ...prev, title: label }))}
                  className="shrink-0 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-rose-500/15 border border-white/8 hover:border-rose-500/30 text-[11px] text-zinc-300 hover:text-rose-200 transition"
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Fully responsive grid — Add button NEVER cuts off on 320px/375px screens! */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                placeholder="Rent / Electricity / Maintenance"
                required
                value={newExpense.title}
                onChange={(e) => setNewExpense((prev) => ({ ...prev, title: e.target.value }))}
                className="sm:col-span-5 min-w-0 w-full input-dark rounded-xl px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 sm:contents gap-2.5">
                <input
                  type="number"
                  min="1"
                  inputMode="numeric"
                  placeholder="Amount ₹"
                  required
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense((prev) => ({ ...prev, amount: e.target.value }))}
                  className="sm:col-span-3 min-w-0 w-full input-dark rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
                <input
                  type="date"
                  value={newExpense.expense_date}
                  onChange={(e) => setNewExpense((prev) => ({ ...prev, expense_date: e.target.value }))}
                  className="sm:col-span-2 min-w-0 w-full input-dark rounded-xl px-2.5 py-2.5 text-xs sm:text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                disabled={savingExpense}
                className="sm:col-span-2 w-full inline-flex items-center justify-center gap-1.5 bg-rose-500 hover:bg-rose-400 disabled:opacity-60 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition shadow-lg shadow-rose-500/20"
              >
                <Plus size={16} /> {savingExpense ? 'Saving…' : 'Add'}
              </button>
            </div>
          </form>

          <section className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-300">
                Expense Log ({expenses.length})
              </h3>
              <span className="text-xs font-bold text-rose-400 tabular-nums">Total: {formatINR(totalExpense)}</span>
            </div>

            {expenses.length === 0 ? (
              <EmptyState
                icon={<Wallet size={20} />}
                title="No expenses recorded"
                description="Track rent, electricity bills, trainer salaries, and servicing to see true net profit."
              />
            ) : (
              <div className="space-y-2">
                {expenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between gap-3 bg-[#151b2a]/85 border border-white/6 rounded-xl px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{exp.title}</p>
                      <p className="text-[11px] font-mono text-zinc-400">
                        {formatDate(exp.expense_date || exp.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-sm font-extrabold text-rose-400 tabular-nums">
                        −{formatINR(exp.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(exp)}
                        aria-label={`Delete ${exp.title}`}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/15 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* WALK-IN ENQUIRIES CRM */}
      {subTab === 'leads' && (
        <div className="space-y-4">
          <form onSubmit={handleLeadSubmit} className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-400 flex items-center gap-1.5">
              <UserPlus size={14} /> Add Walk-in Enquiry
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                placeholder="Visitor Full Name *"
                required
                value={newEnquiry.full_name}
                onChange={(e) => setNewEnquiry((q) => ({ ...q, full_name: e.target.value }))}
                className="w-full min-w-0 input-dark input-dark-cyan rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                inputMode="numeric"
                placeholder="WhatsApp Phone (10 digits) *"
                required
                value={newEnquiry.phone}
                onChange={(e) => setNewEnquiry((q) => ({ ...q, phone: e.target.value }))}
                className="w-full min-w-0 input-dark input-dark-cyan rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                placeholder="Goal, batch or notes (optional)"
                value={newEnquiry.notes}
                onChange={(e) => setNewEnquiry((q) => ({ ...q, notes: e.target.value }))}
                className="flex-1 min-w-0 input-dark input-dark-cyan rounded-xl px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={savingLead}
                className="sm:w-auto w-full shrink-0 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-[#090b10] font-bold px-5 py-2.5 rounded-xl text-sm transition"
              >
                {savingLead ? 'Saving…' : 'Save Lead'}
              </button>
            </div>
          </form>

          <section className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-300">
              Active Enquiries ({enquiries.length})
            </h3>
            {enquiries.length === 0 ? (
              <EmptyState
                icon={<UserPlus size={20} />}
                title="No walk-in leads yet"
                description="Save every visitor’s phone number to follow up on WhatsApp and convert them into paying members."
              />
            ) : (
              <div className="space-y-2.5">
                {enquiries.map((q) => (
                  <div
                    key={q.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#151b2a]/85 border border-white/6 rounded-2xl p-3.5"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-bold text-white truncate">{q.full_name}</p>
                      <p className="text-xs font-mono text-zinc-400">
                        {q.phone} {q.created_at ? `• ${formatDate(q.created_at)}` : ''}
                      </p>
                      {q.notes && <p className="text-xs text-zinc-300">{q.notes}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          openWhatsApp(
                            q.phone,
                            `Hello ${q.full_name} 👋,\n\nThanks for visiting *${gym?.gym_name}*! We'd love to help you start your fitness journey.\n\nReply here to book a free trial workout! 💪`
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition"
                      >
                        <MessageCircle size={13} /> WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={() => onConvertLead(q)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-[#090b10] text-xs font-bold transition"
                      >
                        Convert <ArrowRight size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEnquiry(q.id)}
                        aria-label={`Delete enquiry ${q.full_name}`}
                        className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/15 text-zinc-400 hover:text-rose-400 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
