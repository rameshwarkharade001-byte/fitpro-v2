import { useState } from 'react'
import { Eye, EyeOff, AlertTriangle, CheckCircle2, Mail, Lock, ArrowLeft } from 'lucide-react'
import Modal from '../ui/Modal'
import { supabase, isSupabaseConfigured } from '../../supabaseClient'

function AuthFormInner({ initialMode, onClose, onStartDemo, showToast }) {
  const [mode, setMode] = useState(initialMode) // 'signin' | 'signup' | 'forgot'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [infoMsg, setInfoMsg] = useState('')

  function mapAuthError(error) {
    const msg = error?.message || 'Authentication failed. Please try again.'
    if (/invalid login credentials/i.test(msg)) {
      return 'Incorrect email or password. Double-check your details or reset your password.'
    }
    if (/email not confirmed/i.test(msg)) {
      return 'Please verify your email inbox first, then sign in.'
    }
    if (/user already registered/i.test(msg)) {
      return 'An account with this email already exists. Try signing in instead.'
    }
    if (/rate limit/i.test(msg)) {
      return 'Too many attempts. Please wait a minute and try again.'
    }
    return msg
  }

  async function handleGoogleLogin() {
    setErrorMsg('')
    setInfoMsg('')
    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg('Supabase environment variables are missing. Check your .env file or explore Live Demo.')
      return
    }
    setOauthLoading(true)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: { access_type: 'offline', prompt: 'select_account' },
        },
      })
      if (error) {
        setErrorMsg(
          `Google Sign-In unavailable (${error.message}). Make sure Google provider is enabled in Supabase Auth → Providers, or use Email Sign-In / Live Demo.`
        )
        setOauthLoading(false)
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Could not start Google Sign-In. Please try Email Login.')
      setOauthLoading(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMsg('')
    setInfoMsg('')

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg('Supabase environment variables are not configured. Use Live Demo to test immediately.')
      return
    }

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
          redirectTo: window.location.origin,
        })
        if (error) setErrorMsg(mapAuthError(error))
        else setInfoMsg('Password reset link sent! Check your email inbox (and spam folder).')
        return
      }

      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters long.')
        return
      }

      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: { emailRedirectTo: window.location.origin },
        })
        if (error) {
          setErrorMsg(mapAuthError(error))
        } else if (data?.session) {
          showToast?.('Account created! Let’s set up your gym.', 'success')
          onClose()
        } else {
          setInfoMsg('Account created! Check your email to confirm your address, then sign in.')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        })
        if (error) {
          setErrorMsg(mapAuthError(error))
        } else {
          showToast?.('Welcome back to FitPro v2!', 'success')
          onClose()
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unexpected error. Please check your internet connection.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
        {mode !== 'forgot' && (
          <>
            <button
              type="button"
              disabled={oauthLoading || loading}
              onClick={handleGoogleLogin}
              className="w-full bg-white hover:bg-zinc-100 disabled:opacity-60 text-[#090b10] font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2.5 text-sm transition shadow-sm"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {oauthLoading ? 'Connecting to Google…' : 'Continue with Google'}
            </button>

            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-white/10" />
              <span className="text-[11px] uppercase tracking-wider text-zinc-500">or email</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>
          </>
        )}

        {errorMsg && (
          <div role="alert" className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/12 border border-rose-500/35 text-rose-200 text-xs leading-relaxed">
            <AlertTriangle size={15} className="text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div role="status" className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-emerald-200 text-xs leading-relaxed">
            <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="text-xs font-medium text-zinc-300">
              Owner Email
            </label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                placeholder="owner@yourgym.in"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full input-dark rounded-xl pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="auth-password" className="text-xs font-medium text-zinc-300">
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot')
                      setErrorMsg('')
                      setInfoMsg('')
                    }}
                    className="text-[11px] text-cyan-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  placeholder="Minimum 6 characters"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full input-dark rounded-xl pl-10 pr-10 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || oauthLoading}
            className="w-full bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-[#090b10] font-bold py-2.5 px-4 rounded-xl text-sm shadow-lg shadow-orange-500/20 transition"
          >
            {loading
              ? 'Please wait…'
              : mode === 'signup'
              ? 'Create Account'
              : mode === 'forgot'
              ? 'Send Reset Link'
              : 'Sign In'}
          </button>
        </form>

        <div className="flex flex-col gap-2 pt-1 text-center">
          {mode === 'forgot' ? (
            <button
              type="button"
              onClick={() => {
                setMode('signin')
                setErrorMsg('')
                setInfoMsg('')
              }}
              className="inline-flex items-center justify-center gap-1.5 text-xs text-zinc-400 hover:text-white"
            >
              <ArrowLeft size={14} /> Back to Sign In
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'signup' ? 'signin' : 'signup')
                setErrorMsg('')
                setInfoMsg('')
              }}
              className="text-xs text-zinc-400 hover:text-white"
            >
              {mode === 'signup' ? 'Already have an account? ' : 'New gym owner? '}
              <span className="text-cyan-400 font-semibold underline underline-offset-2">
                {mode === 'signup' ? 'Sign In' : 'Create Free Account'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onClose()
              onStartDemo()
            }}
            className="text-xs text-zinc-500 hover:text-orange-400 transition"
          >
            Want to explore first? Launch Instant Demo →
          </button>
        </div>
      </div>
  )
}

export default function AuthModal({ open, initialMode = 'signin', onClose, onStartDemo, showToast }) {
  const titleMap = {
    signin: 'Sign In to FitPro v2',
    signup: 'Create Gym Owner Account',
    forgot: 'Reset Your Password',
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={titleMap[initialMode] || titleMap.signin}
      subtitle="Private workspace secured by Supabase RLS"
      maxWidth="max-w-sm"
    >
      {open && (
        <AuthFormInner
          key={initialMode}
          initialMode={initialMode}
          onClose={onClose}
          onStartDemo={onStartDemo}
          showToast={showToast}
        />
      )}
    </Modal>
  )
}
