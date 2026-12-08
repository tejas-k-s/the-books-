import { BookOpen, Headphones, Quote, ShieldCheck, Globe, Book } from 'lucide-react'

export function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16">
        <div className="w-16 h-16 rounded-2xl bg-gold-50 dark:bg-brand-900/20 sepia:bg-gold-50/30 flex items-center justify-center text-navy dark:text-cream sepia:text-sepia-text font-serif text-3xl font-bold mx-auto mb-6 glow-gold">
          TTB
        </div>
        <h1 className="serif font-bold text-4xl text-charcoal dark:text-cream sepia:text-sepia-text mb-4 text-gradient-navy underline-gold">About THE BOOKS</h1>
        <p className="text-charcoal text-lg leading-relaxed max-w-2xl mx-auto dark:text-cream sepia:text-sepia-text/80">
          A digital reading platform where you can discover, read, listen to, and understand books —
          all from one place. Built for readers who want choice in how they experience a story.
        </p>
      </div>

      <div className="space-y-10">
        <section className="premium-card p-8 glow-soft hover:glow-blue transition-shadow duration-300">
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="w-6 h-6 text-brand-500 dark:text-brand-400 sepia:text-brand-600" />
            <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text text-gradient-navy underline-gold">Read</h2>
          </div>
          <p className="text-charcoal leading-relaxed dark:text-cream sepia:text-sepia-text/80">
            Read legally accessible books online with a customizable e-reader. Adjust font size,
            line spacing, reading width, and choose between dark, light, and sepia themes. Your
            reading position is saved so you can continue where you left off.
          </p>
        </section>

        <section className="premium-card p-8 glow-soft hover:glow-blue transition-shadow duration-300">
          <div className="flex items-center gap-3 mb-6">
            <Headphones className="w-6 h-6 text-brand-500 dark:text-brand-400 sepia:text-brand-600" />
            <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text text-gradient-navy underline-gold">Listen</h2>
          </div>
          <p className="text-charcoal leading-relaxed dark:text-cream sepia:text-sepia-text/80">
            Convert book text to speech using your browser&rsquo;s built-in Web Speech API. Control
            playback speed (0.75x to 2x), choose voices, and navigate paragraph by paragraph.
            No external APIs or subscriptions required.
          </p>
        </section>

        <section className="premium-card p-8 glow-soft hover:glow-blue transition-shadow duration-300">
          <div className="flex items-center gap-3 mb-6">
            <Quote className="w-6 h-6 text-brand-500 dark:text-brand-400 sepia:text-brand-600" />
            <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text text-gradient-navy underline-gold">Understand</h2>
          </div>
          <p className="text-charcoal leading-relaxed dark:text-cream sepia:text-sepia-text/80">
            Get concise summaries in multiple formats: 30-second, 2-minute, 5-minute, chapter-wise,
            and key takeaways. All summaries are editorially prepared and clearly attributed.
          </p>
        </section>

        <section className="premium-card p-8 glow-soft hover:glow-blue transition-shadow duration-300">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
            <div className="flex-1">
              <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-4 text-gradient-navy underline-gold">Legal &amp; Copyright</h2>
              <p className="text-charcoal leading-relaxed dark:text-cream sepia:text-sepia-text/80 mb-4">
                THE BOOKS only provides full reading and listening for books that are
                legally accessible — public domain, open access, or authorized free sources.
                Copyrighted books are listed with metadata and external authorized links only.
              </p>
            </div>
            <div className="flex gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-green-500 dark:text-green-400 sepia:text-green-600" />
                <span className="text-sm text-charcoal dark:text-cream sepia:text-sepia-text/90">Copyright respected</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-brand-500 dark:text-brand-400 sepia:text-brand-600" />
                <span className="text-sm text-charcoal dark:text-cream sepia:text-sepia-text/90">Open sources</span>
              </div>
              <div className="flex items-center gap-2">
                <Book className="w-5 h-5 text-violet-500 dark:text-violet-400 sepia:text-violet-600" />
                <span className="text-sm text-charcoal dark:text-cream sepia:text-sepia-text/90">Public domain</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-16 pt-8 border-t border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 text-center">
        <p className="text-warm-gray text-sm dark:text-cream sepia:text-sepia-text/80">
          THE BOOKS • Built with React, Vite, Tailwind CSS, and Supabase
        </p>
      </div>
    </div>
  )
}
