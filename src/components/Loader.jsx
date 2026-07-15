export default function Loader({ label = 'Wetter wird geladen…' }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 py-20"
      role="status"
      aria-live="polite"
    >
      <div className="w-14 h-14 rounded-full border-4 border-white/20 border-t-white animate-spin" />
      <div className="text-white/80 text-sm">{label}</div>
    </div>
  )
}
