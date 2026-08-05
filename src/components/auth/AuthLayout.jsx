function GeometricPattern() {
  // 8-pointed star lattice, barely visible — texture, not decoration
  return (
    <svg className="absolute inset-0 h-full w-full text-primary" aria-hidden="true">
      <defs>
        <pattern id="girih" width="88" height="88" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeOpacity="0.05">
            <circle cx="44" cy="44" r="30" />
            <path d="M44 14 L52 36 L74 44 L52 52 L44 74 L36 52 L14 44 L36 36 Z" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#girih)" />
    </svg>
  );
}

export default function AuthLayout({ children }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      <GeometricPattern />
      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight">Halaqa</h1>
          <p className="mt-2 text-text-secondary">A quiet circle for a tranquil soul</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-8 shadow-lg shadow-black/30">
          {children}
        </div>
      </div>
    </div>
  );
}
