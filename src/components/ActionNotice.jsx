/** Inline success / error notice used after an action (matches the pages' existing notice style). */
export default function ActionNotice({ notice }) {
  if (!notice) return null
  const ok = notice.kind === 'ok'
  return (
    <div
      role={ok ? 'status' : 'alert'}
      className={`rounded-xl border px-4 py-2 text-xs font-medium ${
        ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-700'
      }`}
    >
      {notice.text}
    </div>
  )
}
