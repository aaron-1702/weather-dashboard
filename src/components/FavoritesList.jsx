export default function FavoritesList({ favorites, onSelect, onRemove }) {
  if (!favorites || favorites.length === 0) return null

  return (
    <div className="w-full max-w-xl mx-auto mt-6">
      <div className="flex flex-wrap gap-2 justify-center">
        {favorites.map((f) => (
          <div
            key={f.id}
            className="flex items-stretch bg-white/15 backdrop-blur-md border border-white/25 rounded-full overflow-hidden shadow hover:bg-white/25 transition"
          >
            <button
              type="button"
              onClick={() => onSelect({ ...f, query: f.name })}
              className="px-4 py-1.5 text-white text-sm transition active:bg-white/20"
              title={`Wetter für ${f.name}`}
            >
              {f.name}
            </button>
            <button
              type="button"
              onClick={() => onRemove(f.id)}
              className="px-3 text-white/70 hover:text-white hover:bg-white/10 transition border-l border-white/10 active:bg-white/20"
              aria-label={`${f.name} aus Favoriten entfernen`}
            >
              <span aria-hidden>✕</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
