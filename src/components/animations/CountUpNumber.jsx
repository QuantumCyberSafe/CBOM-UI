import { useEffect, useRef } from 'react'
import { animate, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react'

function parseMetric(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const decimals = Number.isInteger(value) ? 0 : (String(value).split('.')[1]?.length ?? 0)
    return { kind: 'single', target: value, decimals, suffix: '', useGrouping: true }
  }
  if (typeof value !== 'string') return null

  const trimmed = value.trim()
  const pairMatch = trimmed.match(/^(\d[\d,]*)\s*\/\s*(\d[\d,]*)$/)
  if (pairMatch) {
    return {
      kind: 'pair',
      left: Number(pairMatch[1].replace(/,/g, '')),
      right: Number(pairMatch[2].replace(/,/g, '')),
    }
  }

  const singleMatch = trimmed.match(/^(\d[\d,]*(?:\.\d+)?)([+%]?(?:\s+Open)?)$/)
  if (!singleMatch) return null

  const numStr = singleMatch[1]
  const target = Number(numStr.replace(/,/g, ''))
  if (!Number.isFinite(target)) return null

  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0
  return {
    kind: 'single',
    target,
    decimals,
    suffix: singleMatch[2] || '',
    useGrouping: numStr.includes(',') || target >= 1000,
  }
}

function formatNumberValue(n, decimals, useGrouping) {
  if (decimals > 0) {
    return n.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }
  const rounded = Math.round(n)
  return useGrouping ? rounded.toLocaleString() : String(rounded)
}

function SingleCounter({ parsed, duration, className }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.15 })
  const prefersReduced = useReducedMotion()
  const motionVal = useMotionValue(prefersReduced ? parsed.target : 0)
  const spanRef = useRef(null)

  const formatted = useTransform(motionVal, (latest) =>
    `${formatNumberValue(latest, parsed.decimals, parsed.useGrouping)}${parsed.suffix}`
  )

  useEffect(() => {
    const unsubscribe = formatted.on('change', (val) => {
      if (spanRef.current) spanRef.current.textContent = val
    })
    return unsubscribe
  }, [formatted])

  useEffect(() => {
    if (!inView) return undefined
    if (prefersReduced) {
      motionVal.set(parsed.target)
      return undefined
    }
    const controls = animate(motionVal, parsed.target, {
      duration: duration / 1000,
      ease: [0.16, 1, 0.3, 1],
    })
    return () => controls.stop()
  }, [inView, parsed.target, duration, prefersReduced, motionVal])

  const initialText = prefersReduced
    ? `${formatNumberValue(parsed.target, parsed.decimals, parsed.useGrouping)}${parsed.suffix}`
    : `${formatNumberValue(0, parsed.decimals, parsed.useGrouping)}${parsed.suffix}`

  return (
    <span
      ref={(node) => {
        ref.current = node
        spanRef.current = node
      }}
      className={`tabular-nums ${className}`.trim()}
    >
      {initialText}
    </span>
  )
}

function PairCounter({ parsed, duration, className }) {
  const ref = useRef(null)
  const spanRef = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.15 })
  const prefersReduced = useReducedMotion()
  const progress = useMotionValue(prefersReduced ? 1 : 0)

  const formatted = useTransform(progress, (p) => {
    const leftVal = Math.round(parsed.left * p).toLocaleString()
    const rightVal = Math.round(parsed.right * p).toLocaleString()
    return `${leftVal} / ${rightVal}`
  })

  useEffect(() => {
    const unsubscribe = formatted.on('change', (val) => {
      if (spanRef.current) spanRef.current.textContent = val
    })
    return unsubscribe
  }, [formatted])

  useEffect(() => {
    if (!inView) return undefined
    if (prefersReduced) {
      progress.set(1)
      return undefined
    }
    const controls = animate(progress, 1, {
      duration: duration / 1000,
      ease: [0.16, 1, 0.3, 1],
    })
    return () => controls.stop()
  }, [inView, parsed.left, parsed.right, duration, prefersReduced, progress])

  const initialText = prefersReduced
    ? `${parsed.left.toLocaleString()} / ${parsed.right.toLocaleString()}`
    : '0 / 0'

  return (
    <span
      ref={(node) => {
        ref.current = node
        spanRef.current = node
      }}
      className={`tabular-nums ${className}`.trim()}
    >
      {initialText}
    </span>
  )
}

export default function CountUpNumber({ value, duration = 1250, className = '' }) {
  const parsed = parseMetric(value)

  if (!parsed) {
    return <span className={className}>{value ?? '—'}</span>
  }

  if (parsed.kind === 'pair') {
    return <PairCounter parsed={parsed} duration={duration} className={className} />
  }

  return <SingleCounter parsed={parsed} duration={duration} className={className} />
}
