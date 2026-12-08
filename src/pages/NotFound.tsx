import { Link } from 'react-router-dom'
import { BookOpen, ArrowLeft } from 'lucide-react'

export function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory dark:bg-navy sepia:bg-sepia-bg px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-ivory dark:bg-navy/30 sepia:bg-sepia-text/20 flex items-center justify-center text-warm-gray dark:text-cream sepia:text-sepia-text/60 mx-auto mb-8 glow-soft">
          <BookOpen className="w-6 h-6" />
        </div>
        <h1 className="serif font-bold text-6xl text-charcoal dark:text-cream sepia:text-sepia-text mb-2 text-gradient-navy underline-gold">404</h1>
        <p className="text-warm-gray text-lg mb-6 dark:text-cream sepia:text-sepia-text/80">Page not found</p>
        <p className="text-charcoal text-sm mb-10 dark:text-cream sepia:text-sepia-text/80">
          The page you&rsquo;re looking for doesn&rsquo;t exist. It may have been moved or removed.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary inline-block btn-glow">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to home
          </Link>
          <Link to="/free" className="btn-ghost inline-block">
            <BookOpen className="w-4 h-4 mr-2" /> Browse free books
          </Link>
        </div>
      </div>
    </div>
  )
}
