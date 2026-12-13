import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'

const STAGGER_CONTAINER_VARIANTS = {
  hidden: {},
  show: (stagger = 0.07) => ({
    transition: {
      staggerChildren: stagger,
    },
  }),
}

const STAGGER_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.36, ease: 'easeOut' },
  },
}

export function StaggerContainer({
  children,
  className = '',
  stagger = 0.07,
  as = 'div',
  ...props
}) {
  const prefersReduced = useReducedMotion()
  const Component = motion[as] || motion.div

  if (prefersReduced) {
    const Plain = as
    return (
      <Plain className={className} {...props}>
        {children}
      </Plain>
    )
  }

  return (
    <Component
      variants={STAGGER_CONTAINER_VARIANTS}
      custom={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      className={className}
      {...props}
    >
      {children}
    </Component>
  )
}

export function StaggerItem({ children, className = '', as = 'div', ...props }) {
  const prefersReduced = useReducedMotion()
  const Component = motion[as] || motion.div

  if (prefersReduced) {
    const Plain = as
    return (
      <Plain className={className} {...props}>
        {children}
      </Plain>
    )
  }

  return (
    <Component variants={STAGGER_ITEM_VARIANTS} className={className} {...props}>
      {children}
    </Component>
  )
}

export function RevealSection({
  children,
  className = '',
  delay = 0,
  y = 22,
  direction = 'up',
  as = 'section',
  ...props
}) {
  const prefersReduced = useReducedMotion()
  const Component = motion[as] || motion.section

  if (prefersReduced) {
    const Plain = as
    return (
      <Plain className={className} {...props}>
        {children}
      </Plain>
    )
  }

  const initialOffset =
    direction === 'left'
      ? { opacity: 0, x: -24, y: 0 }
      : direction === 'right'
        ? { opacity: 0, x: 24, y: 0 }
        : direction === 'scale'
          ? { opacity: 0, scale: 0.96, y: 12 }
          : { opacity: 0, y }

  return (
    <Component
      initial={initialOffset}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
      {...props}
    >
      {children}
    </Component>
  )
}

export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(75, 67, 233, 0.24)',
  accentGlow = 'rgba(229, 168, 60, 0.14)',
  lift = -3,
  as = 'div',
  ...props
}) {
  const prefersReduced = useReducedMotion()
  const mouseX = useMotionValue(-999)
  const mouseY = useMotionValue(-999)

  const background = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, ${accentGlow} 42%, transparent 72%)`
  const Component = motion[as] || motion.div

  function handleMouseMove(e) {
    if (prefersReduced) return
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set(e.clientX - rect.left)
    mouseY.set(e.clientY - rect.top)
  }

  function handleMouseLeave() {
    mouseX.set(-999)
    mouseY.set(-999)
  }

  return (
    <Component
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={prefersReduced || lift === 0 ? undefined : { y: lift }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`group relative overflow-hidden ${className}`.trim()}
      {...props}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ background }}
          className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}
      {children}
    </Component>
  )
}

export function TactileButton({ children, className = '', type = 'button', disabled, ...props }) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={prefersReduced || disabled ? undefined : { y: -1.5 }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  )
}

const MotionRouterLink = motion.create(Link)

export function TactileLink({ children, className = '', ...props }) {
  const prefersReduced = useReducedMotion()

  return (
    <MotionRouterLink
      whileHover={prefersReduced ? undefined : { y: -1.5 }}
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className={className}
      {...props}
    >
      {children}
    </MotionRouterLink>
  )
}

const PULSE_TONES = {
  gold: {
    dot: 'bg-[#E5A83C] shadow-[0_0_10px_#E5A83C]',
    ring: 'bg-[#E5A83C]/70',
  },
  violet: {
    dot: 'bg-[#7C75FF] shadow-[0_0_10px_#7C75FF]',
    ring: 'bg-[#7C75FF]/70',
  },
  emerald: {
    dot: 'bg-emerald-400 shadow-[0_0_10px_#34d399]',
    ring: 'bg-emerald-400/70',
  },
  rose: {
    dot: 'bg-rose-400 shadow-[0_0_10px_#fb7185]',
    ring: 'bg-rose-400/70',
  },
}

export function LivePulseDot({ tone = 'gold', size = 'h-2 w-2', className = '' }) {
  const prefersReduced = useReducedMotion()
  const palette = PULSE_TONES[tone] ?? PULSE_TONES.gold

  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center ${size} ${className}`.trim()}>
      {!prefersReduced && (
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.85], opacity: [0.75, 0] }}
          transition={{ duration: 1.7, repeat: Infinity, ease: 'easeOut' }}
          className={`absolute inset-0 rounded-full ${palette.ring}`}
        />
      )}
      <span className={`relative h-full w-full rounded-full ${palette.dot}`} />
    </span>
  )
}

export function SlidingTabPill({ layoutId, className = '' }) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.span
      layoutId={layoutId}
      aria-hidden="true"
      transition={
        prefersReduced
          ? { duration: 0 }
          : { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }
      }
      className={className}
    />
  )
}

export function SkeletonShimmer({ className = '' }) {
  const prefersReduced = useReducedMotion()

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[#4B43E9]/20 bg-[#120D24]/85 ${className}`.trim()}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: 1.45, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-[#7C75FF]/16 to-transparent"
        />
      )}
    </div>
  )
}

export function DashboardSkeleton({ cards = 5 }) {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <SkeletonShimmer className="h-[340px] w-full rounded-3xl" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: cards }).map((_, idx) => (
          <SkeletonShimmer key={idx} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SkeletonShimmer className="h-72 rounded-2xl lg:col-span-4" />
        <SkeletonShimmer className="h-72 rounded-2xl lg:col-span-4" />
        <SkeletonShimmer className="h-72 rounded-2xl lg:col-span-4" />
      </div>
    </div>
  )
}
