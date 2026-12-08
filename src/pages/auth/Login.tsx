import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { Button } from '@/components/ui/Button'
import { Mail, Lock, User, ArrowRight, BookOpen } from 'lucide-react'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, mode } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) {
      toast('Login failed', error.message, 'error')
    } else {
      navigate('/library')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory dark:bg-navy sepia:bg-sepia-bg px-4">
      <div className="max-w-md w-full premium-card p-8 md:p-12 shadow-sm border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 glow-soft">
        <div className="text-center mb-10">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-cream font-serif text-lg font-bold mx-auto mb-4 glow-gold">
            TTB
          </div>
          <h1 className="serif font-bold text-2xl text-charcoal dark:text-cream sepia:text-sepia-text text-gradient-navy underline-gold">Welcome back</h1>
          <p className="text-charcoal text-sm mt-2 dark:text-cream sepia:text-sepia-text/80">Sign in to your THE BOOKS library</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray dark:text-cream sepia:text-sepia-text/80" />
              <input
                type="email"
                className="w-full pl-11 pr-4 py-4 rounded-xl input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray dark:text-cream sepia:text-sepia-text/80" />
              <input
                type="password"
                className="w-full pl-11 pr-4 py-4 rounded-xl input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <Button type="submit" className="w-full btn-glow" isLoading={loading}>
            {loading ? <ArrowRight className="w-4 h-4 animate-spin" /> : 'Sign in'}
          </Button>

          <p className="text-center text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/80">
            Don&rsquo;t have an account?{' '}
            <Link to="/register" className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-medium hover:underline underline-blue">Create one</Link>
          </p>

          {mode === 'local' && (
            <p className="text-center text-[11px] leading-relaxed text-warm-gray dark:text-cream/70 sepia:text-sepia-text/60 bg-ink-50/60 dark:bg-cream/5 sepia:bg-sepia-text/10 rounded-lg px-3 py-2">
              Demo mode: accounts are stored in this browser only. Connect Supabase for real, synced accounts.
            </p>
          )}

          <div className="mt-8">
            <Button type="button" variant="outline" className="w-full" onClick={() => navigate('/')}>
              <BookOpen className="w-4 h-4 mr-2" /> Back to home
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
