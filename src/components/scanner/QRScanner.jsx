import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import {
  Camera,
  CameraOff,
  SwitchCamera,
  Upload,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  MessageCircle,
  IndianRupee,
  Clock,
  ScanLine,
  Flame,
  LogOut,
} from 'lucide-react'
import {
  formatDate,
  formatDuration,
  formatINR,
  formatTime,
  getBatchLabel,
  getMemberStatus,
  playScanSound,
  sanitizeText,
} from '../../lib/formatters'
import { BatchBadge, StatusBadge } from '../ui/Badge'
import EmptyState from '../ui/EmptyState'

const READER_ID = 'fitpro-qr-reader'

export default function QRScanner({
  members,
  todayAttendance,
  memberPauses = {},
  onMarkPresent,
  onCheckOut,
  onCollectFee,
  onSendReminder,
  showToast,
}) {
  const scannerRef = useRef(null)
  const fileInputRef = useRef(null)
  const lastScanRef = useRef({ code: '', ts: 0 })

  const [scanning, setScanning] = useState(false)
  const [starting, setStarting] = useState(false)
  const [facingMode, setFacingMode] = useState('environment')
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [cameraError, setCameraError] = useState('')
  const [scanResult, setScanResult] = useState(null)
  const [manualQuery, setManualQuery] = useState('')
  const [recentScans, setRecentScans] = useState([])

  const attendanceByMember = useMemo(() => {
    const map = {}
    todayAttendance.forEach((a) => { map[a.member_id] = a })
    return map
  }, [todayAttendance])

  const memberById = useMemo(() => {
    const map = {}
    members.forEach((m) => { map[m.id] = m })
    return map
  }, [members])

  const stopCamera = useCallback(async () => {
    const inst = scannerRef.current
    if (inst) {
      try {
        if (inst.isScanning) await inst.stop()
        await inst.clear()
      } catch {
        // Ignore teardown errors
      }
      scannerRef.current = null
    }
    setScanning(false)
    setStarting(false)
  }, [])

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [stopCamera])

  const processDecodedId = useCallback(async (decodedText, { bypassCooldown = false } = {}) => {
    const code = sanitizeText(decodedText, 120)
    if (!code || !/^[a-zA-Z0-9\-_]+$/.test(code)) {
      if (soundEnabled) playScanSound('error')
      setScanResult({
        kind: 'unknown',
        title: 'INVALID QR PAYLOAD',
        message: 'Unrecognized QR format. Scan an official FITPRO Member ID Pass.',
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      })
      return
    }

    const now = Date.now()
    if (!bypassCooldown && lastScanRef.current.code === code && now - lastScanRef.current.ts < 2800) {
      return
    }
    lastScanRef.current = { code, ts: now }

    const member = members.find((m) => m.id === code)
    const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

    if (!member) {
      if (soundEnabled) playScanSound('error')
      const result = {
        kind: 'unknown',
        title: 'UNKNOWN QR PASS',
        message: `No member matches pass code "${code.slice(0, 24)}".`,
        time: timeStr,
      }
      setScanResult(result)
      setRecentScans((prev) => [{ ...result, id: `${Date.now()}` }, ...prev].slice(0, 10))
      return
    }

    const status = getMemberStatus(member, memberPauses[member.id])

    if (status.key === 'paused') {
      if (soundEnabled) playScanSound('warning')
      const result = {
        kind: 'expiring',
        member,
        status,
        title: 'MEMBERSHIP FROZEN',
        message: `Pass is currently paused (${status.days}d saved). Resume inside Edit Member before check-in.`,
        time: timeStr,
      }
      setScanResult(result)
      setRecentScans((prev) => [{ ...result, id: `${Date.now()}` }, ...prev].slice(0, 10))
      return
    }

    if (status.key === 'expired') {
      if (soundEnabled) playScanSound('error')
      const result = {
        kind: 'expired',
        member,
        status,
        title: 'EXPIRED PASS • BLOCKED',
        message: `Expired ${formatDate(member.expiry_date)} (${status.detail}). Collect ${formatINR(member.fee_amount)} to reactivate.`,
        time: timeStr,
      }
      setScanResult(result)
      setRecentScans((prev) => [{ ...result, id: `${Date.now()}` }, ...prev].slice(0, 10))
      return
    }

    // Check if member is already checked in today -> offer / perform Check-Out!
    const existingAtt = attendanceByMember[member.id]
    if (existingAtt) {
      if (existingAtt.check_out_time) {
        if (soundEnabled) playScanSound('warning')
        const dur = formatDuration(existingAtt.check_in_time, existingAtt.check_out_time)
        const result = {
          kind: 'duplicate',
          member,
          status,
          title: 'SESSION COMPLETED',
          message: `Checked out at ${formatTime(existingAtt.check_out_time)}${dur ? ` (${dur} workout)` : ''}.`,
          time: timeStr,
        }
        setScanResult(result)
        return
      }
      const outRes = await onCheckOut(member.id, { silent: true })
      if (outRes?.status === 'checked_out') {
        if (soundEnabled) playScanSound('warning')
        const dur = formatDuration(existingAtt.check_in_time || outRes.record?.check_in_time, outRes.record?.check_out_time)
        const result = {
          kind: 'duplicate',
          member,
          status,
          title: 'CHECKED OUT',
          message: `See you tomorrow!${dur ? ` Workout duration: ${dur}.` : ''}`,
          time: timeStr,
        }
        setScanResult(result)
        setRecentScans((prev) => [{ ...result, id: `${Date.now()}` }, ...prev].slice(0, 10))
      } else {
        if (soundEnabled) playScanSound('warning')
        setScanResult({
          kind: 'duplicate',
          member,
          status,
          title: 'ALREADY CHECKED IN',
          message: `${member.full_name} is on the floor today. (Run SQL migration for Check-Out times.)`,
          time: timeStr,
        })
      }
      return
    }

    const checkRes = await onMarkPresent(member.id, { silent: true })

    if (checkRes?.status === 'error') {
      if (soundEnabled) playScanSound('error')
      setScanResult({
        kind: 'unknown',
        member,
        status,
        title: 'CHECK-IN FAILED',
        message: checkRes.error || 'Could not sync attendance to Supabase.',
        time: timeStr,
      })
      return
    }

    if (status.key === 'expiring' || status.key === 'pending') {
      if (soundEnabled) playScanSound('warning')
      const result = {
        kind: 'expiring',
        member,
        status,
        title: `${status.label} • CHECKED IN`,
        message: `Valid till ${formatDate(member.expiry_date)}. Follow up for ${formatINR(member.fee_amount)} renewal.`,
        time: timeStr,
      }
      setScanResult(result)
      setRecentScans((prev) => [{ ...result, id: `${Date.now()}` }, ...prev].slice(0, 10))
    } else {
      if (soundEnabled) playScanSound('success')
      const result = {
        kind: 'active',
        member,
        status,
        title: 'ACTIVE • CHECKED IN',
        message: `${getBatchLabel(member.batch)} batch • Valid till ${formatDate(member.expiry_date)}`,
        time: timeStr,
      }
      setScanResult(result)
      setRecentScans((prev) => [{ ...result, id: `${Date.now()}` }, ...prev].slice(0, 10))
    }
  }, [attendanceByMember, memberPauses, members, onCheckOut, onMarkPresent, soundEnabled])

  async function startCamera(nextFacing = facingMode) {
    setCameraError('')
    setStarting(true)
    try {
      await stopCamera()
      const html5QrCode = new Html5Qrcode(READER_ID, { verbose: false })
      scannerRef.current = html5QrCode
      await html5QrCode.start(
        { facingMode: nextFacing },
        { fps: 12, qrbox: { width: 220, height: 220 }, aspectRatio: 1.0 },
        (decodedText) => processDecodedId(decodedText),
        () => {}
      )
      setFacingMode(nextFacing)
      setScanning(true)
    } catch (err) {
      const msg = err?.message || String(err)
      if (/notallowed|permission/i.test(msg)) {
        setCameraError('Camera permission denied. Allow camera access in browser settings or upload a QR pass image.')
      } else if (/notfound|no camera|requested device/i.test(msg)) {
        setCameraError('No camera detected on this device. Use "Scan Image" or Manual Check-In.')
      } else {
        setCameraError(`Could not open camera (${msg}). Use HTTPS or Scan Image fallback.`)
      }
      setScanning(false)
    } finally {
      setStarting(false)
    }
  }

  async function switchCamera() {
    const next = facingMode === 'environment' ? 'user' : 'environment'
    if (scanning) await startCamera(next)
    else setFacingMode(next)
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setCameraError('')
    try {
      if (scanning) await stopCamera()
      const html5QrCode = new Html5Qrcode(READER_ID, { verbose: false })
      const decodedText = await html5QrCode.scanFile(file, false)
      await html5QrCode.clear()
      await processDecodedId(decodedText, { bypassCooldown: true })
    } catch {
      if (soundEnabled) playScanSound('error')
      showToast?.('No valid QR code found in that image.', 'error')
    } finally {
      e.target.value = ''
    }
  }

  const manualMatches = useMemo(() => {
    const q = manualQuery.trim().toLowerCase()
    const base = q
      ? members.filter((m) => m.full_name.toLowerCase().includes(q) || m.phone.includes(q))
      : members.filter((m) => !attendanceByMember[m.id]?.check_out_time)
    return base.slice(0, 6)
  }, [members, manualQuery, attendanceByMember])

  const checkedInList = useMemo(() => {
    return todayAttendance
      .map((a) => ({ attendance: a, member: memberById[a.member_id] }))
      .filter((x) => Boolean(x.member))
  }, [todayAttendance, memberById])

  const alertStyles = {
    active: { box: 'bg-[#A3E635]/15 border-[#A3E635]/55 text-white', icon: <CheckCircle2 size={28} className="text-[#A3E635] shrink-0" />, badge: 'text-[#A3E635]' },
    expiring: { box: 'bg-[#FF5500]/16 border-[#FF5500]/55 text-white', icon: <AlertTriangle size={28} className="text-[#FF7A33] shrink-0" />, badge: 'text-[#FF7A33]' },
    duplicate: { box: 'bg-white/8 border-white/25 text-white', icon: <Clock size={28} className="text-zinc-200 shrink-0" />, badge: 'text-zinc-200' },
    expired: { box: 'bg-red-500/18 border-red-500/60 text-white', icon: <XCircle size={28} className="text-red-400 shrink-0" />, badge: 'text-red-400' },
    unknown: { box: 'bg-red-500/15 border-red-500/50 text-white', icon: <XCircle size={28} className="text-red-400 shrink-0" />, badge: 'text-red-400' },
  }

  return (
    <div className="space-y-4 animate-tab-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-athletic text-3xl sm:text-4xl font-black text-white flex items-center gap-2 leading-none tracking-[0.04em]">
            <ScanLine size={26} className="text-[#FF5500]" /> QR Gate In / Out
          </h2>
          <p className="text-xs font-mono text-zinc-400 mt-1">
            <span className="text-[#A3E635] font-bold">{Object.keys(attendanceByMember).length}</span> / {members.length} CHECKED IN • 2ND SCAN = CHECK OUT
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled((s) => !s)}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition ${
            soundEnabled ? 'bg-[#A3E635]/12 border-[#A3E635]/35 text-[#A3E635]' : 'bg-[#141419] border-white/10 text-zinc-400'
          }`}
        >
          {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          {soundEnabled ? 'AUDIO ON' : 'MUTED'}
        </button>
      </div>

      {scanResult && (
        <div role="alert" className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl animate-scale-in ${alertStyles[scanResult.kind].box}`}>
          <div className="flex items-start gap-3 min-w-0">
            {alertStyles[scanResult.kind].icon}
            <div className="min-w-0 space-y-0.5">
              <p className={`text-xs font-mono font-extrabold tracking-[0.14em] ${alertStyles[scanResult.kind].badge}`}>
                {scanResult.title} • {scanResult.time}
              </p>
              {scanResult.member && (
                <p className="font-athletic text-2xl font-black text-white leading-none truncate">{scanResult.member.full_name}</p>
              )}
              <p className="text-xs text-zinc-200">{scanResult.message}</p>
            </div>
          </div>

          {scanResult.member && (scanResult.kind === 'expired' || scanResult.kind === 'expiring') && (
            <div className="flex items-center gap-2 shrink-0">
              <button type="button" onClick={() => onSendReminder(scanResult.member)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#A3E635] text-[#0A0A0C] text-xs font-black uppercase">
                <MessageCircle size={14} /> Remind
              </button>
              <button type="button" onClick={() => onCollectFee(scanResult.member)} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FF5500] text-[#0A0A0C] text-xs font-black uppercase">
                <IndianRupee size={14} /> Renew
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-4">
        <section className="lg:col-span-6 gym-card rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="relative w-full aspect-square max-w-[340px] mx-auto rounded-2xl overflow-hidden bg-[#060608] border border-white/10 flex items-center justify-center">
            <div id={READER_ID} className={`w-full h-full ${scanning ? 'block' : 'hidden'}`} />
            {!scanning && (
              <div className="text-center p-6 space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FF5500]/14 border border-[#FF5500]/35 flex items-center justify-center text-[#FF5500]">
                  <Camera size={28} />
                </div>
                <div className="space-y-1">
                  <p className="font-athletic text-xl font-black text-white">Camera Ready</p>
                  <p className="text-xs text-zinc-400">Scan once to Check-In. Scan again to Check-Out.</p>
                </div>
              </div>
            )}
            {scanning && (
              <div className="pointer-events-none absolute inset-10 border-2 border-[#A3E635]/40 rounded-2xl">
                <span className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-4 border-l-4 border-[#FF5500] rounded-tl-lg" />
                <span className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-4 border-r-4 border-[#FF5500] rounded-tr-lg" />
                <span className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-4 border-l-4 border-[#FF5500] rounded-bl-lg" />
                <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-4 border-r-4 border-[#FF5500] rounded-br-lg" />
                <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-[#A3E635] to-transparent shadow-[0_0_12px_#A3E635] animate-scan-line" />
              </div>
            )}
          </div>

          {cameraError && (
            <div role="alert" className="p-3 rounded-xl bg-red-500/12 border border-red-500/35 text-red-200 text-xs leading-relaxed">
              {cameraError}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {!scanning ? (
              <button type="button" disabled={starting} onClick={() => startCamera(facingMode)} className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] disabled:opacity-60 text-[#0A0A0C] font-athletic text-base font-black tracking-wider transition">
                <Camera size={16} /> {starting ? 'OPENING…' : 'START CAM'}
              </button>
            ) : (
              <button type="button" onClick={stopCamera} className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-red-500 hover:bg-red-400 text-white font-athletic text-base font-black tracking-wider transition">
                <CameraOff size={16} /> STOP CAM
              </button>
            )}
            <button type="button" onClick={switchCamera} className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#16161C] hover:bg-[#202028] border border-white/10 text-zinc-200 text-xs font-bold transition">
              <SwitchCamera size={15} /> {facingMode === 'environment' ? 'Front' : 'Rear'}
            </button>
            <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#A3E635]/14 hover:bg-[#A3E635]/24 border border-[#A3E635]/35 text-[#A3E635] text-xs font-bold transition">
              <Upload size={15} /> Scan Image
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </div>
        </section>

        <section className="lg:col-span-6 space-y-4">
          <div className="gym-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="font-athletic text-lg font-black text-[#FF5500] tracking-wide">Quick Manual In / Out</h3>
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input type="search" value={manualQuery} onChange={(e) => setManualQuery(e.target.value)} placeholder="Search member name or phone..." className="w-full input-dark rounded-xl pl-9 pr-3 py-2.5 text-sm" />
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {members.length === 0 ? (
                <p className="text-xs text-zinc-500 py-5 text-center">No registered members yet — add an admission first.</p>
              ) : manualMatches.length === 0 ? (
                <p className="text-xs text-zinc-500 py-5 text-center">{manualQuery ? 'No matching members.' : 'All active sessions completed today!'}</p>
              ) : (
                manualMatches.map((m) => {
                  const st = getMemberStatus(m, memberPauses[m.id])
                  const att = attendanceByMember[m.id]
                  const checkedIn = Boolean(att)
                  const checkedOut = Boolean(att?.check_out_time)
                  return (
                    <div key={m.id} className="flex items-center justify-between gap-2 bg-[#0C0C10] border border-white/8 rounded-xl p-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-white truncate">{m.full_name}</p>
                          <BatchBadge batch={m.batch} />
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusBadge {...st} />
                          <span className="text-[10px] font-mono text-zinc-400">{m.phone}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => processDecodedId(m.id, { bypassCooldown: true })}
                        className={`shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-xl font-athletic text-sm font-black tracking-wide transition ${
                          checkedOut
                            ? 'bg-white/8 text-zinc-400'
                            : checkedIn
                            ? 'bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C]'
                            : 'bg-[#A3E635] hover:bg-[#b8f04f] text-[#0A0A0C]'
                        }`}
                      >
                        {checkedOut ? 'DONE' : checkedIn ? <><LogOut size={13} /> OUT</> : 'IN'}
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          <div className="gym-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="font-athletic text-lg font-black text-[#A3E635] tracking-wide flex items-center gap-1.5">
              <Flame size={16} /> Today’s Sessions ({checkedInList.length})
            </h3>
            {checkedInList.length === 0 && recentScans.length === 0 ? (
              <EmptyState
                icon={<ScanLine size={20} />}
                title="No Members Checked In Today Yet"
                description="Scan a QR pass or tap IN above to start tracking daily check-in & check-out times."
              />
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {checkedInList.map(({ attendance, member }) => {
                  const inTime = formatTime(attendance.check_in_time)
                  const outTime = formatTime(attendance.check_out_time)
                  const dur = formatDuration(attendance.check_in_time, attendance.check_out_time)
                  return (
                    <div key={attendance.id || member.id} className="flex items-center justify-between gap-2 bg-[#0C0C10] border border-white/8 rounded-xl px-3 py-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-white">{member.full_name}</p>
                        <p className="text-[10px] font-mono text-zinc-400">
                          {inTime ? `IN ${inTime}` : 'Present'}
                          {outTime ? ` → OUT ${outTime}` : ''}
                          {dur ? ` (${dur})` : ''}
                        </p>
                      </div>
                      {!attendance.check_out_time ? (
                        <button
                          type="button"
                          onClick={() => onCheckOut(member.id)}
                          className="shrink-0 px-2.5 py-1 rounded-lg bg-[#FF5500]/18 hover:bg-[#FF5500] border border-[#FF5500]/40 text-[#FF7A33] hover:text-[#0A0A0C] text-[10px] font-mono font-bold transition"
                        >
                          OUT
                        </button>
                      ) : (
                        <span className="text-[10px] font-mono text-[#A3E635] shrink-0">DONE ✓</span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
