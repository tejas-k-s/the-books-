import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { PremiumCard } from '@/components/ui/PremiumCard'
import { ShoppingCart, Clock, Truck } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  order_placed: { label: 'Order Placed', color: 'text-warm-gray dark:text-cream sepia:text-sepia-text' },
  payment_confirmed: { label: 'Payment Confirmed', color: 'text-brand-600 dark:text-brand-400 sepia:text-brand-700' },
  processing: { label: 'Processing', color: 'text-blue-600 dark:text-blue-400 sepia:text-blue-700' },
  ready_for_dispatch: { label: 'Ready for Dispatch', color: 'text-gold-600 dark:text-gold-400 sepia:text-gold-700' },
  shipped: { label: 'Shipped', color: 'text-blue-600 dark:text-brand-400 sepia:text-brand-700' },
  out_for_delivery: { label: 'Out for Delivery', color: 'text-blue-600 dark:text-brand-400 sepia:text-brand-700' },
  delivered: { label: 'Delivered', color: 'text-green-600 dark:text-green-400 sepia:text-green-700' },
  cancelled: { label: 'Cancelled', color: 'text-red-600 dark:text-red-400 sepia:text-red-700' },
  return_requested: { label: 'Return Requested', color: 'text-amber-600 dark:text-amber-400 sepia:text-amber-800' },
  refunded: { label: 'Refunded', color: 'text-ink-600 dark:text-ink-400 sepia:text-sepia-text/80' },
}

export function OrdersPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || !supabase) {
      setLoading(false)
      return
    }
    supabase
      .from('orders')
      .select('*, order_items(*, book_editions(*, author_books(*)))')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders(data ?? [])
        setLoading(false)
      })
      .catch((err) => {
        toast('Failed to load orders', err.message, 'error')
        setLoading(false)
      })
  }, [user, supabase, toast])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text mb-8">Orders</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="serif font-bold text-3xl text-charcoal dark:text-cream sepia:text-sepia-text underline-gold">My Orders</h1>
          <p className="text-charcoal text-sm dark:text-cream sepia:text-sepia-text/80 mt-1">
            Track your purchases and order history
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingCart className="w-10 h-10 text-ink-200 dark:text-ink-700 sepia:text-sepia-text/40 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-charcoal dark:text-cream sepia:text-sepia-text mb-2">No orders yet</h3>
          <p className="text-warm-gray dark:text-cream sepia:text-sepia-text/70">Your order history will appear here.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 bg-cream dark:bg-navy/50 sepia:bg-sepia-paper/50 shadow-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-ink-50/40 dark:bg-navy/30 sepia:bg-sepia-text/20 border-b border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30">
                <th className="px-6 py-4 text-xs font-semibold text-warm-gray dark:text-cream sepia:text-sepia-text/80">Order #</th>
                <th className="px-6 py-4 text-xs font-semibold text-warm-gray dark:text-cream sepia:text-sepia-text/80">Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-warm-gray dark:text-cream sepia:text-sepia-text/80">Items</th>
                <th className="px-6 py-4 text-xs font-semibold text-warm-gray dark:text-cream sepia:text-sepia-text/80">Total</th>
                <th className="px-6 py-4 text-xs font-semibold text-warm-gray dark:text-cream sepia:text-sepia-text/80">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const status = STATUS_LABELS[order.order_status] || STATUS_LABELS.order_placed
                return (
                  <tr key={order.id} className="border-b border-ink-200/40 dark:border-ink-800/40 sepia:border-sepia-text/30 hover:bg-ink-50/30 dark:hover:bg-navy/30 sepia:hover:bg-sepia-text/10 transition-colors">
                    <td className="px-6 py-4 text-sm font-mono text-charcoal dark:text-cream sepia:text-sepia-text">{order.order_number}</td>
                    <td className="px-6 py-4 text-sm text-charcoal dark:text-cream sepia:text-sepia-text">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm text-charcoal dark:text-cream sepia:text-sepia-text">
                      {(order.order_items ?? []).length} item{(order.order_items ?? []).length !== 1 ? 's' : ''}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-charcoal dark:text-cream sepia:text-sepia-text">₹{order.total_amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
