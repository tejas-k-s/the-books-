import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { PremiumCard } from '@/components/ui/PremiumCard'
import { User, Mail, MapPin, Languages, ShieldCheck, Edit2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function ProfilePage() {
  const { profile, author, updateProfile, user } = useAuth()
  const { toast } = useToast()
  const [editing, setEditing] = useState(false)

  if (!user || !profile) return null

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setEditing(false)
    const { error } = await updateProfile({
      full_name: (e.target as any).elements.namedItem('full_name')?.value || '',
      country: (e.target as any).elements.namedItem('country')?.value || '',
      bio: (e.target as any).elements.namedItem('bio')?.value || '',
    })
    if (error) {
      toast('Update failed', error.message, 'error')
    } else {
      toast('Profile updated', undefined, 'success')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text underline-gold">Profile</h1>
          <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80 mt-1">
            Manage your account and reading preferences
          </p>
        </div>
        <Button onClick={() => setEditing(!editing)} variant="outline">
          <Edit2 className="w-4 h-4 mr-2" /> {editing ? 'Cancel' : 'Edit Profile'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <PremiumCard className="p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-brand-500 flex items-center justify-center text-cream font-serif text-2xl font-bold mx-auto mb-4 overflow-hidden border-4 border-cream dark:border-navy sepia:border-sepia-paper">
              {profile.username?.charAt(0) || user.email?.charAt(0) || 'U'}
            </div>
            <h3 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-1">
              {profile.full_name || profile.username || 'Reader'}
            </h3>
            <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70">{user.email}</p>
            {author?.verification_status === 'approved' && (
              <div className="flex items-center justify-center gap-2 mt-3">
                <ShieldCheck className="w-4 h-4 text-brand-500" />
                <span className="text-xs font-medium text-brand-600 dark:text-brand-400 sepia:text-brand-700">Verified Author</span>
              </div>
            )}
          </PremiumCard>
        </div>

        <div className="lg:col-span-2">
          {editing ? (
            <PremiumCard p="6">
              <form onSubmit={handleSave} className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Full Name</label>
                  <input name="full_name" type="text" className="w-full pr-4 py-3 rounded-xl input-field" defaultValue={profile.full_name || ''} required />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Country</label>
                  <input name="country" type="text" className="w-full pr-4 py-3 rounded-xl input-field" defaultValue={profile.country || ''} />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs text-warm-gray uppercase tracking-wider font-semibold dark:text-cream sepia:text-sepia-text/80">Biography</label>
                  <textarea name="bio" className="w-full pr-4 py-3 rounded-xl input-field" defaultValue={profile.bio || ''} rows={3} />
                </div>
                <Button type="submit" className="w-full btn-glow">Save Changes</Button>
              </form>
            </PremiumCard>
          ) : (
            <PremiumCard className="p-6 space-y-5">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-brand-500" />
                <div>
                  <p className="text-sm font-semibold text-charcoal dark:text-cream sepia:text-sepia-text">Full Name</p>
                  <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70">{profile.full_name || '—'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-brand-500" />
                <div>
                  <p className="text-sm font-semibold text-charcoal dark:text-cream sepia:text-sepia-text">Email</p>
                  <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-brand-500" />
                <div>
                  <p className="text-sm font-semibold text-charcoal dark:text-cream sepia:text-sepia-text">Country</p>
                  <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70">{profile.country || '—'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Languages className="w-5 h-5 text-brand-500" />
                <div>
                  <p className="text-sm font-semibold text-charcoal dark:text-cream sepia:text-sepia-text">Preferred Language</p>
                  <p className="text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70">{profile.preferred_language || 'English'}</p>
                </div>
              </div>
              {author && (
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-brand-500" />
                  <div>
                    <p className="text-sm font-semibold text-charcoal dark:text-cream sepia:text-sepia-text">Author Status</p>
                    <p className={`text-sm font-medium ${author.verification_status === 'approved' ? 'text-brand-600 dark:text-brand-400 sepia:text-brand-700' : 'text-warm-gray dark:text-cream sepia:text-sepia-text/70'}`}>
                      {author.verification_status?.charAt(0).toUpperCase() + author.verification_status?.slice(1)}
                    </p>
                  </div>
                </div>
              )}
            </PremiumCard>
          )}
        </div>
      </div>
    </div>
  )
}
