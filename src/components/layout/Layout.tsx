import { Outlet } from 'react-router-dom'

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal dark:bg-navy dark:text-cream sepia:bg-sepia-bg sepia:text-sepia-text">
      {children}
      <Outlet />
    </div>
  )
}
