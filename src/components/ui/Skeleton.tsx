export function Skeleton({ className = '', ...props }: { className?: string; [key: string]: any }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-ivory/60 dark:bg-navy/40 sepia:bg-sepia-text/10 ${className}`}
      {...props}
    />
  )
}

export function SkeletonCircle({ className = '', ...props }: { className?: string; [key: string]: any }) {
  return (
    <div
      className={`animate-pulse rounded-full bg-ivory/60 dark:bg-navy/40 sepia:bg-sepia-text/10 ${className}`}
      {...props}
    />
  )
}

export function SkeletonText({ className = '', ...props }: { className?: string; [key: string]: any }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-ivory/60 h-4 dark:bg-navy/40 sepia:bg-sepia-text/10 mb-3 ${className}`}
      {...props}
    />
  )
}

export function SkeletonLine({ width = '100%', className = '', ...props }: { width?: string; className?: string; [key: string]: any }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-ivory/60 h-4 dark:bg-navy/40 sepia:bg-sepia-text/10 w-[${width}] ${className}`}
      {...props}
    />
  )
}
