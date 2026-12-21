// Anzeyl's mark: a white "A" crossed by a blue swoosh on a navy rounded square.
// Redrawn as a vector from the logo Anzeyl supplied (21 Dec 2026); the same artwork is public/logo.svg.
// `light` (footer, on navy) adds a faint ring so the square's edge stays visible.
export function Logo({ light = false }: { light?: boolean }) {
  const id = light ? "lgf" : "lgn"; // unique gradient ids: the nav and footer logos share a page
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0d3f80" /><stop offset=".45" stopColor="#061f4a" /><stop offset="1" stopColor="#020c24" /></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#1b74f0" /><stop offset=".5" stopColor="#25c4ff" /><stop offset=".78" stopColor="#1a8cff" /><stop offset="1" stopColor="#3aa6ff" /></linearGradient>
      </defs>
      <rect width="100" height="100" rx="20" fill={`url(#${id}b)`} stroke={light ? "rgba(255,255,255,.22)" : "none"} strokeWidth="3" />
      <path d="M50.6 17.5 L89 80.5 L75.6 80.5 L50.2 37.5 L24.8 80.5 L11.4 80.5 Z" fill="#fff" stroke="#fff" strokeWidth="3.6" strokeLinejoin="round" />
      <path d="M10.6 84.4 C21 72 35.5 58.5 50.5 51.2 C63.5 45 78 39.5 93.8 34.6 C89.5 37.5 87 42.5 85.2 47 C75.5 51.5 62 58.5 48.4 69 C40.5 75 34.5 80.5 29.8 84.4 Z" fill={`url(#${id}s)`} />
    </svg>
  );
}
