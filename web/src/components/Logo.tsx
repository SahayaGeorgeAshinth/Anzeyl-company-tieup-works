export function Logo({ light = false }: { light?: boolean }) {
  const a = light ? "#fff" : "#16132b";
  return (
    <svg viewBox="0 0 26 26" aria-hidden="true">
      <circle cx="7" cy="7" r="5.5" fill={a} /><circle cx="19" cy="7" r="5.5" fill="#ff6a2b" />
      <circle cx="7" cy="19" r="5.5" fill="#ff6a2b" /><circle cx="19" cy="19" r="5.5" fill={a} />
    </svg>
  );
}
