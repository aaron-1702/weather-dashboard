export default function Loader({ label = 'Wetter wird geladen…' }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 py-20"
      role="status"
      aria-live="polite"
    >
      <div className="h-14 w-14 rounded-full border-4 border-line border-t-lime animate-spin" />
      <div className="text-[13px] text-muted">{label}</div>
    </div>
  )
}
