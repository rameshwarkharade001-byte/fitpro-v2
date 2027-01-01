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
  Sparkles,
  ScanLine,
} from 'lucide-react'
import {
  formatDate,
  formatINR,
  getBatchLabel,
  getMemberStatus,
  playScanSound,
} from '../../lib/formatters'
import { BatchBadge, StatusBadge } from '../ui/Badge'

const READER_ID = 'fitpro-qr-reader'

export default function QRScanner({
  members,
  todayAttendance,
  demoMode,
  onMarkPresent,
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
  const [scanResult, setScanResult] = useState(null) // { kind, member, status, message, time }
  const [manualQuery, setManualQuery] = useState('')
  const [recentScans, setRecentScans] = useState([])

  const presentIds = useMemo(() => new Set(todayAttendance.map((a) => a.member_id)), [todayAttendance])

  const memberById = useMemo(() => {
    const map = {}
    members.forEach((m) => { map[m.id] = m })
    return map
  }, [members])

  const stopCamera = useCallback(async () => {
    const inst = scannerRef.current
    if (inst) {
      try {
        if (inst.isScanning) {
          await inst.stop()
        }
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
    const code = String(decodedText || '').trim()
    if (!code) return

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
        message: `No member found matching ID "${code.slice(0, 24)}".`,
        time: timeStr,
      }
      setScanResult(result)
      setRecentScans((prev) => [{ ...result, id: `${Date.now()}` }, ...prev].slice(0, 10))
      return
    }

    const status = getMemberStatus(member)

    if (status.key === 'expired') {
      if (soundEnabled) playScanSound('error')
      const result = {
        kind: 'expired',
        member,
        status,
        title: 'EXPIRED MEMBERSHIP',
        message: `Expired ${formatDate(member.expiry_date)} (${status.detail}). Collect ${formatINR(member.fee_amount)} to renew!`,
        time: timeStr,
      }
      setScanResult(result)
      setRecentScans((prev) => [{ ...result, id: `${Date.now()}` }, ...prev].slice(0, 10))
      return
    }

    const checkRes = await onMarkPresent(member.id, { silent: true })

    if (checkRes?.status === 'duplicate') {
      if (soundEnabled) playScanSound('warning')
      const result = {
        kind: 'duplicate',
        member,
        status,
        title: 'ALREADY CHECKED IN',
        message: `${member.full_name} is already marked present today.`,
        time: timeStr,
      }
      setScanResult(result)
      setRecentScans((prev) => [{ ...result, id: `${Date.now()}` }, ...prev].slice(0, 10))
      return
    }

    if (checkRes?.status === 'error') {
      if (soundEnabled) playScanSound('error')
      const result = {
        kind: 'unknown',
        member,
        status,
        title: 'CHECK-IN FAILED',
        message: checkRes.error || 'Could not sync attendance. Check connection.',
        time: timeStr,
      }
      setScanResult(result)
      return
    }

    if (status.key === 'expiring' || status.key === 'pending') {
      if (soundEnabled) playScanSound('warning')
      const result = {
        kind: 'expiring',
        member,
        status,
        title: `${status.label.toUpperCase()} • CHECKED IN`,
        message: `Valid till ${formatDate(member.expiry_date)}. Remind about renewal (${formatINR(member.fee_amount)}).`,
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
  }, [members, onMarkPresent, soundEnabled])

  async function startCamera(nextFacing = facingMode) {
    setCameraError('')
    setStarting(true)
    try {
      await stopCamera()
      const html5QrCode = new Html5Qrcode(READER_ID, { verbose: false })
      scannerRef.current = html5QrCode
      await html5QrCode.start(
        { facingMode: nextFacing },
        {
          fps: 12,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          processDecodedId(decodedText)
        },
        () => {
          // Ignore per-frame decode misses
        }
      )
      setFacingMode(nextFacing)
      setScanning(true)
    } catch (err) {
      const msg = err?.message || String(err)
      if (/notallowed|permission/i.test(msg)) {
        setCameraError('Camera permission denied. Allow camera access in browser settings, or upload a QR image below.')
      } else if (/notfound|no camera|requested device/i.test(msg)) {
        setCameraError('No camera detected on this device. Use "Upload QR Image" or Quick Manual Check-In below.')
      } else {
        setCameraError(`Could not open camera (${msg}). Ensure HTTPS or localhost, or use Upload QR Image.`)
      }
      setScanning(false)
    } finally {
      setStarting(false)
    }
  }

  async function switchCamera() {
    const next = facingMode === 'environment' ? 'user' : 'environment'
    if (scanning) {
      await startCamera(next)
    } else {
      setFacingMode(next)
    }
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setCameraError('')
    try {
      const wasScanning = scanning
      if (wasScanning) await stopCamera()
      const html5QrCode = new Html5Qrcode(READER_ID, { verbose: false })
      const decodedText = await html5QrCode.scanFile(file, false)
      await html5QrCode.clear()
      await processDecodedId(decodedText, { bypassCooldown: true })
    } catch {
      if (soundEnabled) playScanSound('error')
      showToast?.('No valid QR code detected in that image.', 'error')
    } finally {
      e.target.value = ''
    }
  }

  const manualMatches = useMemo(() => {
    const q = manualQuery.trim().toLowerCase()
    const base = q
      ? members.filter((m) => m.full_name.toLowerCase().includes(q) || m.phone.includes(q))
      : members.filter((m) => !presentIds.has(m.id))
    return base.slice(0, 6)
  }, [members, manualQuery, presentIds])

  const checkedInList = useMemo(() => {
    return todayAttendance
      .map((a) => ({ attendance: a, member: memberById[a.member_id] }))
      .filter((x) => Boolean(x.member))
  }, [todayAttendance, memberById])

  const alertStyles = {
    active: {
      box: 'bg-emerald-500/16 border-emerald-500/50 text-emerald-100',
      icon: <CheckCircle2 size={28} className="text-emerald-400 shrink-0" />,
      badge: 'text-emerald-300',
    },
    expiring: {
      box: 'bg-amber-500/16 border-amber-500/50 text-amber-100',
      icon: <AlertTriangle size={28} className="text-amber-300 shrink-0" />,
      badge: 'text-amber-300',
    },
    duplicate: {
      box: 'bg-cyan-500/16 border-cyan-500/45 text-cyan-100',
      icon: <Clock size={28} className="text-cyan-400 shrink-0" />,
      badge: 'text-cyan-300',
    },
    expired: {
      box: 'bg-rose-500/18 border-rose-500/55 text-rose-100',
      icon: <XCircle size={28} className="text-rose-400 shrink-0" />,
      badge: 'text-rose-300',
    },
    unknown: {
      box: 'bg-rose-500/15 border-rose-500/45 text-rose-100',
      icon: <XCircle size={28} className="text-rose-400 shrink-0" />,
      badge: 'text-rose-300',
    },
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <ScanLine size={22} className="text-cyan-400" /> Live QR Gate Scanner
          </h2>
          <p className="text-xs text-zinc-400">
            Instant camera check-in with ACTIVE / EXPIRED alerts • {presentIds.size}/{members.length} checked in today
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSoundEnabled((s) => !s)}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition ${
            soundEnabled
              ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-300'
              : 'bg-white/5 border-white/10 text-zinc-400'
          }`}
        >
          {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          {soundEnabled ? 'Sound On' : 'Muted'}
        </button>
      </div>

      {/* Live Flash Status Alert */}
      {scanResult && (
        <div
          role="alert"
          className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl animate-scale-in ${alertStyles[scanResult.kind].box}`}
        >
          <div className="flex items-start gap-3 min-w-0">
            {alertStyles[scanResult.kind].icon}
            <div className="min-w-0 space-y-0.5">
              <p className={`text-xs font-mono font-extrabold tracking-[0.16em] ${alertStyles[scanResult.kind].badge}`}>
                {scanResult.title} • {scanResult.time}
              </p>
              {scanResult.member && (
                <p className="text-lg font-extrabold text-white truncate">{scanResult.member.full_name}</p>
              )}
              <p className="text-xs opacity-90">{scanResult.message}</p>
            </div>
          </div>

          {scanResult.member && (scanResult.kind === 'expired' || scanResult.kind === 'expiring') && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onSendReminder(scanResult.member)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 text-[#090b10] text-xs font-bold"
              >
                <MessageCircle size={14} /> Remind
              </button>
              <button
                type="button"
                onClick={() => onCollectFee(scanResult.member)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-orange-500 text-[#090b10] text-xs font-bold"
              >
                <IndianRupee size={14} /> Renew
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-4">
        {/* Camera Frame */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="relative w-full aspect-square max-w-[340px] mx-auto rounded-2xl overflow-hidden bg-[#07090e] border border-white/10 flex items-center justify-center">
            <div id={READER_ID} className={`w-full h-full ${scanning ? 'block' : 'hidden'}`} />

            {!scanning && (
              <div className="text-center p-6 space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/12 border border-cyan-500/25 flex items-center justify-center text-cyan-400">
                  <Camera size={28} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-white">Camera Ready</p>
                  <p className="text-xs text-zinc-400">Tap Start Camera to scan member QR passes live.</p>
                </div>
              </div>
            )}

            {scanning && (
              <>
                {/* Crisp reticle overlay */}
                <div className="pointer-events-none absolute inset-10 border-2 border-cyan-400/50 rounded-2xl">
                  <span className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-4 border-l-4 border-orange-400 rounded-tl-lg" />
                  <span className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-4 border-r-4 border-orange-400 rounded-tr-lg" />
                  <span className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-4 border-l-4 border-orange-400 rounded-bl-lg" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-4 border-r-4 border-orange-400 rounded-br-lg" />
                  <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_12px_#22d3ee] animate-scan-line" />
                </div>
              </>
            )}
          </div>

          {cameraError && (
            <div role="alert" className="p-3 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-200 text-xs leading-relaxed">
              {cameraError}
            </div>
          )}

          {/* Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {!scanning ? (
              <button
                type="button"
                disabled={starting}
                onClick={() => startCamera(facingMode)}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-[#090b10] text-xs font-bold transition shadow-lg shadow-orange-500/20"
              >
                <Camera size={15} /> {starting ? 'Opening…' : 'Start Camera'}
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold transition"
              >
                <CameraOff size={15} /> Stop Camera
              </button>
            )}

            <button
              type="button"
              onClick={switchCamera}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-xs font-semibold transition"
            >
              <SwitchCamera size={15} /> {facingMode === 'environment' ? 'Front Cam' : 'Rear Cam'}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-semibold transition"
            >
              <Upload size={15} /> Scan Image
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>

          {/* Demo Simulation Shortcuts */}
          {demoMode && members.length > 0 && (
            <div className="rounded-2xl bg-white/[0.025] border border-white/8 p-3 space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Sparkles size={12} className="text-orange-400" /> Test Scanner Feedback (No Camera Needed)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {members.find((m) => getMemberStatus(m).key === 'active' && !presentIds.has(m.id)) && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = members.find((m) => getMemberStatus(m).key === 'active' && !presentIds.has(m.id))
                      if (target) processDecodedId(target.id, { bypassCooldown: true })
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold"
                  >
                    Simulate Active Pass
                  </button>
                )}
                {members.find((m) => getMemberStatus(m).key === 'expiring') && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = members.find((m) => getMemberStatus(m).key === 'expiring')
                      if (target) processDecodedId(target.id, { bypassCooldown: true })
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold"
                  >
                    Simulate Expiring Pass
                  </button>
                )}
                {members.find((m) => getMemberStatus(m).key === 'expired') && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = members.find((m) => getMemberStatus(m).key === 'expired')
                      if (target) processDecodedId(target.id, { bypassCooldown: true })
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-bold"
                  >
                    Simulate Expired Pass
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Manual Check-In & Feed */}
        <section className="lg:col-span-6 space-y-4">
          <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-orange-400">Quick Manual Check-In</h3>
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                placeholder="Search member name or phone..."
                className="w-full input-dark rounded-xl pl-9 pr-3 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {manualMatches.length === 0 ? (
                <p className="text-xs text-zinc-500 py-4 text-center">
                  {manualQuery ? 'No matching members.' : 'Everyone is already checked in today!'}
                </p>
              ) : (
                manualMatches.map((m) => {
                  const st = getMemberStatus(m)
                  const present = presentIds.has(m.id)
                  return (
                    <div key={m.id} className="flex items-center justify-between gap-2 bg-[#151b2a] border border-white/6 rounded-xl p-2.5">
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
                        className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition ${
                          present
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-cyan-500 hover:bg-cyan-400 text-[#090b10]'
                        }`}
                      >
                        {present ? 'Checked ✓' : 'Verify & In'}
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-400">
              Today’s Attendance ({checkedInList.length})
            </h3>
            {checkedInList.length === 0 && recentScans.length === 0 ? (
              <p className="text-xs text-zinc-500 py-3">Scan your first member QR pass to start today’s live log.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {recentScans.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 bg-white/[0.03] border border-white/6 rounded-xl px-3 py-2 text-xs">
                    <span className="truncate font-semibold text-white">
                      {s.member ? s.member.full_name : 'Unknown QR'}
                    </span>
                    <span className={`text-[10px] font-mono font-bold shrink-0 ${alertStyles[s.kind].badge}`}>
                      {s.kind.toUpperCase()} • {s.time}
                    </span>
                  </div>
                ))}
                {checkedInList
                  .filter(({ member }) => !recentScans.some((r) => r.member?.id === member.id))
                  .map(({ attendance, member }) => (
                    <div key={attendance.id || member.id} className="flex items-center justify-between gap-2 bg-[#151b2a]/70 border border-white/5 rounded-xl px-3 py-2 text-xs">
                      <span className="truncate font-medium text-zinc-200">{member.full_name}</span>
                      <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                        {getBatchLabel(member.batch)} • Present ✓
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
