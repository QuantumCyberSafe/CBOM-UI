import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

export default function PageTransition({ pageKey, children, className = '' }) {
  const prefersReduced = useReducedMotion()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pageKey}
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
        transition={{ duration: prefersReduced ? 0 : 0.3, ease: 'easeOut' }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
