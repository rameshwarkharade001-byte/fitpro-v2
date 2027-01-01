import { Component } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error occurred.',
    }
  }

  componentDidCatch(error) {
    console.error('FitPro ErrorBoundary caught:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass-card rounded-3xl p-6 sm:p-8 text-center space-y-4 my-6">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-red-500/15 border border-red-500/35 flex items-center justify-center text-red-400">
            <AlertTriangle size={22} />
          </div>
          <div className="space-y-1">
            <h2 className="font-athletic text-xl font-black text-white">Couldn’t Load This View</h2>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
              {this.state.message}
            </p>
          </div>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#FF6B1F] text-[#0A0A0C] text-xs font-black uppercase transition"
            >
              <RotateCcw size={14} /> Try Again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-zinc-200 text-xs font-semibold transition"
            >
              Reload Page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
