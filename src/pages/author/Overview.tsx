import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { DollarSign, BookOpen, TrendingUp, ShoppingCart, Users, Activity, Clock, ShieldAlert, Upload, Store } from 'lucide-react'
import type { AuthorStats, Order } from '@/types'

const statCards = [
  { label: 'Total Published Books', value: '--', icon: BookOpen, color: 'text-brand-500' },
  { label: 'Total Pending Books', value: '--', icon: Clock, color: 'text-warm-gray' },
  { label: 'Total Sales', value: '--', icon: ShoppingCart, color: 'text-green-500' },
  { label: 'Estimated Earnings', value: '--', icon: DollarSign, color: 'text-emerald-500' },
]

export function StudioOverview() {
  const { author, user } = useAuth()
  const { toast } = useToast()
  const [stats, setStats] = useState<AuthorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [recentOrders, setRecentOrders] = useState<Order[]>([])

  useEffect(() => {
    if (!supabase || !user) {
      setLoading(false)
      return
    }
    const fetchStats = async () => {
      try {
        let authorId = author?.id
        if (!authorId) {
          const { data: a } = await supabase.from('authors').select('*').eq('user_id', user.id).maybeSingle()
          authorId = a?.id
          if (a) {
            // update context not needed here
          }
        }
        if (!authorId) {
          setLoading(false)
          return
        }

        const [booksRes, editionsRes, ordersRes] = await Promise.all([
          supabase.from('author_books').select('publication_status, is_free, digital_price, total_sales').eq('author_id', authorId),
          supabase.from('book_editions').select('format, stock_quantity, fulfilment_type').eq('book_id', '00000000-0000-0000-0000-000000000000').limit(0),
          supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(10),
        ])

        const books = booksRes.data ?? []
        const published = books.filter((b) => b.publication_status === 'published').length
        const pending = books.filter((b) => ['draft', 'submitted_for_review', 'under_review', 'changes_requested'].includes(b.publication_status)).length
        const totalSales = books.reduce((acc, b) => acc + (b.total_sales || 0), 0)
        const estimatedEarnings = books.reduce((acc, b) => acc + ((b.total_sales || 0) * (b.digital_price || 0)), 0)

        setStats({
          totalPublishedBooks: published,
          totalPendingBooks: pending,
          totalSales,
          totalDigitalDownloads: 0,
          physicalBookOrders: 0,
          estimatedEarnings,
          availablePayoutBalance: estimatedEarnings,
          monthlyRevenue: estimatedEarnings,
          recentOrders: ordersRes.data ?? [],
          recentActivity: [],
        })
        setRecentOrders(ordersRes.data ?? [])
      } catch (e) {
        toast('Failed to load stats', (e as Error).message, 'error')
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [supabase, user, author, toast])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-32 animate-pulse rounded-full bg-ink-200 dark:bg-ink-700 sepia:bg-sepia-text/30" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text text-gradient-navy underline-gold">Studio Overview</h1>
          <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80 mt-1">
            Manage your publishing business on THE BOOKS
          </p>
        </div>
        {author?.verification_status !== 'approved' && (
          <div className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 sepia:text-amber-800 text-sm font-medium flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            Your account is pending approval. You cannot publish books yet.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => {
          const Comp = card.icon
          let value = '--'
          if (stats) {
            if (card.label === 'Total Published Books') value = String(stats.totalPublishedBooks)
            if (card.label === 'Total Pending Books') value = String(stats.totalPendingBooks)
            if (card.label === 'Total Sales') value = String(stats.totalSales)
            if (card.label === 'Estimated Earnings') value = `₹${stats.estimatedEarnings.toLocaleString()}`
          }
          return (
            <div key={card.label} className="p-5 rounded-3xl border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-cream dark:bg-navy/50 sepia:bg-sepia-paper/50 shadow-sm glow-soft">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.color} bg-brand-50 dark:bg-brand-900/20 sepia:bg-brand-50/30`}>
                <Comp className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-charcoal dark:text-cream sepia:text-sepia-text">{value}</p>
              <p className="text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70 mt-1">{card.label}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 p-5 rounded-3xl border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-cream dark:bg-navy/50 sepia:bg-sepia-paper/50 shadow-sm">
          <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-4">Recent Orders</h2>
          <div className="overflow-hidden rounded-2xl border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-ink-50/40 dark:bg-navy/30 sepia:bg-sepia-text/20">
                  <th className="px-4 py-3 text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70 font-medium">Order #</th>
                  <th className="px-4 py-3 text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70 font-medium">Customer</th>
                  <th className="px-4 py-3 text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70 font-medium">Amount</th>
                  <th className="px-4 py-3 text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70 font-medium">Status</th>
                  <th className="px-4 py-3 text-xs text-warm-gray dark:text-cream sepia:text-sepia-text/70 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {(recentOrders.length ? recentOrders : []).map((o) => (
                  <tr key={o.order_number} className="border-b border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 hover:bg-ink-50/30 dark:hover:bg-navy/30 sepia:hover:bg-sepia-text/10 transition-colors">
                    <td className="px-4 py-3 text-sm text-charcoal dark:text-cream sepia:text-sepia-text font-mono">{o.order_number}</td>
                    <td className="px-4 py-3 text-sm text-charcoal dark:text-cream sepia:text-sepia-text">{o.customer_name}</td>
                    <td className="px-4 py-3 text-sm text-charcoal dark:text-cream sepia:text-sepia-text">₹{o.total_amount.toLocaleString()}</td>
                    <td className="px-4 py-3 text-xs font-medium">
                      <span className={`px-2 py-1 rounded-full text-xs ${o.payment_status === 'paid' ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 sepia:bg-green-100 sepia:text-green-800' : 'bg-ink-100 text-ink-600 dark:bg-ink-700 dark:text-cream sepia:bg-sepia-text/20 sepia:text-sepia-text'}`}>
                        {o.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-warm-gray dark:text-cream sepia:text-sepia-text/70">{o.created_at ? new Date(o.created_at).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {recentOrders.length === 0 && (
            <div className="text-center py-10">
              <ShoppingCart className="w-10 h-10 text-ink-200 dark:text-ink-700 sepia:text-sepia-text/40 mx-auto mb-3" />
              <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/70 text-sm">No orders yet</p>
            </div>
          )}
        </div>

        <div className="p-5 rounded-3xl border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-cream dark:bg-navy/50 sepia:bg-sepia-paper/50 shadow-sm">
          <h2 className="serif font-bold text-xl text-charcoal dark:text-cream sepia:text-sepia-text mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button
              onClick={() => {}}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-charcoal dark:text-cream sepia:text-sepia-text hover:bg-brand-50 dark:hover:bg-brand-500/30 sepia:hover:bg-brand-50/40 transition-colors border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30"
            >
              <Upload className="w-5 h-5" />
              Upload New Book
            </button>
            <button
              onClick={() => {}}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-charcoal dark:text-cream sepia:text-sepia-text hover:bg-brand-50 dark:hover:bg-brand-500/30 sepia:hover:bg-brand-50/40 transition-colors border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30"
            >
              <BookOpen className="w-5 h-5" />
              Manage My Books
            </button>
            <button
              onClick={() => {}}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-charcoal dark:text-cream sepia:text-sepia-text hover:bg-brand-50 dark:hover:bg-brand-500/30 sepia:hover:bg-brand-50/40 transition-colors border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30"
            >
              <Store className="w-5 h-5" />
              Customize Storefront
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
