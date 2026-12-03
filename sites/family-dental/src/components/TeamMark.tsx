const palettes = [
  { wash: "#E7F2EE", ink: "#16463B" },
  { wash: "#F8E7DF", ink: "#8C3B2A" },
  { wash: "#E5EEF3", ink: "#1C3D4E" },
];

export function TeamMark({ index }: { index: number }) {
  const palette = palettes[index % palettes.length];
  return (
    <svg className="team-mark" viewBox="0 0 72 72" aria-hidden="true">
      <rect width="72" height="72" rx="36" fill={palette.wash} />
      <circle cx="36" cy="28" r="10" fill={palette.ink} />
      <path d="M18 58c3-12 12-16 18-16s15 4 18 16" fill={palette.ink} />
    </svg>
  );
}
