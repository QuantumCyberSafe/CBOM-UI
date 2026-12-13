import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'

export default function ScrollProgressBar() {
  const prefersReduced = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  })

  if (prefersReduced) return null

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2.5px] bg-gradient-to-r from-[#4B43E9] via-[#9D96FF] to-[#E5A83C] shadow-[0_0_12px_rgba(229,168,60,0.65)]"
    />
  )
}
