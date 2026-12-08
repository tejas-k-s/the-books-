import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { Button } from '@/components/ui/Button'
import { Mail, Lock, User, ArrowRight, BookOpen, MailCheck, ShieldCheck, FileText, Link as LinkIcon, MapPin, Languages } from 'lucide-react'

export function AuthorRegister() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const { registerAuthor, isAuthenticated } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    penName: '',
    email: '',
    password: '',
    biography: '',
    country: '',
    preferredLanguage: 'en',
    writingGenres: [] as string[],
    socialLinks: {} as Record<string, string>,
    website: '',
    copyrightDeclaration: false,
    termsAgreed: false,
  })

  const [avatarFile, setAvatarFile] = useState<File | null>(null)

  const handleInput = (key: string, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleGenreToggle = (genre: string) => {
    setForm((prev) => ({
      ...prev,
      writingGenres: prev.writingGenres.includes(genre)
        ? prev.writingGenres.filter((g) => g !== genre)
        : [...prev.writingGenres, genre],
    }))
  }

  const handleSocialChange = (platform: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [platform]: value },
    }))
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setAvatarFile(e.target.files[0])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await registerAuthor(form)
    setLoading(false)
    if (error) {
      toast('Registration failed', error.message, 'error')
    } else {
      toast('Author application submitted', 'We will review your profile shortly', 'success')
      navigate('/author/onboarding')
    }
  }

  if (!isAuthenticated) {
    navigate('/login')
    return null
  }

  const genres = ['Fiction', 'Non-Fiction', 'Science Fiction', 'Fantasy', 'Mystery', 'Thriller', 'Romance', 'History', 'Biography', 'Self-Help', 'Business', 'Technology', 'Poetry', 'Children', 'Academic']
  const socialPlatforms = [
    { key: 'twitter', label: 'Twitter/X', icon: null },
    { key: 'instagram', label: 'Instagram', icon: null },
    { key: 'facebook', label: 'Facebook', icon: null },
    { key: 'linkedin', label: 'LinkedIn', icon: null },
    { key: 'website', label: 'Website', icon: null },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory dark:bg-navy sepia:bg-sepia-bg px-4 py-6">
      <div className="max-w-2xl w-full premium-card p-6 md:p-10 shadow-sm border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 glow-soft">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-brand-500 flex items-center justify-center text-cream font-serif text-xl font-bold mx-auto mb-4 glow-gold">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="serif font-bold text-2xl text-charcoal dark:text-cream sepia:text-sepia-text text-gradient-navy underline-gold">
            {step === 1 ? 'Become an Author' : 'Author Onboarding'}
          </h1>
          <p className="text-charcoal text-sm mt-2 dark:text-cream sepia:text-sepia-text/80">
            {step === 1 ? 'Publish and sell your books on THE BOOKS' : 'Complete your author profile'}
          </p>
          <div className="flex justify-center gap-1 mt-3">
            {[1, 2].map((s) => (
              <div key={s} className={`w-2 h-2 rounded-full transition-colors ${step === s ? 'bg-brand-500' : 'bg-ink-200/30 dark:bg-ink-700/30 sepia:bg-sepia-text/30'}`} />
            ))}
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Full Name</label>
              <input
                type="text"
                className="w-full pr-4 py-4 rounded-xl input-field"
                value={form.fullName}
                onChange={(e) => handleInput('fullName', e.target.value)}
                placeholder="Jane Doe"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Pen Name</label>
              <input
                type="text"
                className="w-full pr-4 py-4 rounded-xl input-field"
                value={form.penName}
                onChange={(e) => handleInput('penName', e.target.value)}
                placeholder="J. D. Writer"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray dark:text-cream sepia:text-sepia-text/80" />
                <input
                  type="email"
                  className="w-full pl-11 pr-4 py-4 rounded-xl input-field"
                  value={form.email}
                  onChange={(e) => handleInput('email', e.target.value)}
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
                  value={form.password}
                  onChange={(e) => handleInput('password', e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Author Biography</label>
              <textarea
                className="w-full pr-4 py-4 rounded-xl input-field"
                value={form.biography}
                onChange={(e) => handleInput('biography', e.target.value)}
                placeholder="Tell readers about yourself and your writing..."
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Country</label>
                <input
                  type="text"
                  className="w-full pr-4 py-4 rounded-xl input-field"
                  value={form.country}
                  onChange={(e) => handleInput('country', e.target.value)}
                  placeholder="India"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Preferred Language</label>
                <select
                  className="w-full pr-4 py-4 rounded-xl input-field"
                  value={form.preferredLanguage}
                  onChange={(e) => handleInput('preferredLanguage', e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="bn">Bengali</option>
                  <option value="ta">Tamil</option>
                  <option value="te">Telugu</option>
                  <option value="mr">Marathi</option>
                  <option value="gu">Gujarati</option>
                  <option value="kn">Kannada</option>
                  <option value="ml">Malayalam</option>
                  <option value="pa">Punjabi</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Writing Genres</label>
              <div className="grid grid-cols-3 gap-2">
                {genres.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGenreToggle(g)}
                    className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all ${form.writingGenres.includes(g) ? 'bg-brand-500 border-brand-500 text-cream dark:bg-brand-500 dark:text-cream sepia:bg-brand-500 sepia:text-cream' : 'border-ink-200/40 text-warm-gray hover:bg-brand-50 hover:text-brand-500 dark:border-ink-700 dark:text-cream dark:hover:bg-brand-500 dark:hover:text-cream sepia:border-sepia-text/40 sepia:text-sepia-text sepia:hover:bg-brand-50 sepia:hover:text-brand-600'}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Social Media Links</label>
              <div className="space-y-2">
                {socialPlatforms.map((p) => (
                  <div key={p.key} className="relative">
                    <input
                      type="url"
                      className="w-full pr-4 py-3 rounded-xl input-field"
                      value={form.socialLinks[p.key] || ''}
                      onChange={(e) => handleSocialChange(p.key, e.target.value)}
                      placeholder={`https://example.com/${p.key.toLowerCase()}`}
                    />
                  </div>
                ))}
                <div className="relative">
                  <input
                    type="url"
                    className="w-full pr-4 py-3 rounded-xl input-field"
                    value={form.website}
                    onChange={(e) => handleInput('website', e.target.value)}
                    placeholder="https://yourwebsite.com (optional)"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Profile Photograph (optional)</label>
              <input
                type="file"
                accept="image/*"
                className="w-full text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70"
                onChange={handleAvatarChange}
              />
              {avatarFile && <p className="text-xs text-green-500 dark:text-green-400 sepia:text-green-700">{avatarFile.name}</p>}
            </div>

            <div className="space-y-3 pt-4 border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.copyrightDeclaration}
                  onChange={(e) => handleInput('copyrightDeclaration', e.target.checked)}
                  className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500 border-ink-300 dark:border-ink-600"
                />
                <label className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text leading-relaxed cursor-pointer">
                  I declare that I own the copyright or have appropriate authorization to publish and sell the books I upload on this platform.
                </label>
              </div>
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.termsAgreed}
                  onChange={(e) => handleInput('termsAgreed', e.target.checked)}
                  className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500 border-ink-300 dark:border-ink-600"
                />
                <label className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text leading-relaxed cursor-pointer">
                  I agree to the <Link to="/about" className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 hover:underline underline-blue">Author Publishing Agreement</Link> and platform terms of service.
                </label>
              </div>
            </div>

            <div className="bg-ink-50/40 dark:bg-navy/30 sepia:bg-sepia-text/20 rounded-xl p-4 border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
              <div className="flex items-start gap-3 mb-3">
                <ShieldCheck className="w-5 h-5 text-brand-500 mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-charcoal dark:text-cream sepia:text-sepia-text">What happens next?</h3>
                  <p className="text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70 mt-1">
                    Your application will be reviewed by our admin team. You will receive an email once approved. Approved authors can upload and sell books through TTB Author Studio.
                  </p>
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full btn-glow" isLoading={loading} disabled={!form.copyrightDeclaration || !form.termsAgreed}>
              {loading ? <ArrowRight className="w-4 h-4 animate-spin" /> : 'Submit Author Application'}
            </Button>

            <p className="text-center text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/80">
              Already have an author account?{' '}
              <Link to="/login" className="text-brand-500 dark:text-brand-400 sepia:text-brand-600 font-medium hover:underline underline-blue">Sign in</Link>
            </p>

            <div className="mt-6">
              <Button variant="outline" className="w-full" onClick={() => navigate('/')}>
                <BookOpen className="w-4 h-4 mr-2" /> Back to home
              </Button>
            </div>
          </form>
        ) : (
          <div className="text-center py-10">
            <div className="w-16 h-16 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-500 dark:text-brand-400 sepia:text-brand-600 mx-auto mb-6">
              <MailCheck className="w-8 h-8" />
            </div>
            <h2 className="serif font-bold text-2xl text-charcoal dark:text-cream sepia:text-sepia-text mb-3">Application Submitted</h2>
            <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80 max-w-md mx-auto mb-8">
              Thank you for applying to become an author on THE BOOKS. Our team will review your profile and get back to you via email.
            </p>
            <Button className="btn-glow" onClick={() => navigate('/')}>
              <BookOpen className="w-4 h-4 mr-2" /> Return to Home
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
