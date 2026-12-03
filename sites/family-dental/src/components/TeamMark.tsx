const palettes = [
  { wash: "#E7F2EE", ink: "#16463B", face: "#F7F3EA" },
  { wash: "#F8E7DF", ink: "#8C3B2A", face: "#F7F3EA" },
  { wash: "#E5EEF3", ink: "#1C3D4E", face: "#F7F3EA" },
];

function hairPath(index: number): string {
  if (index % 3 === 1) return "M24 30c1-9 7-14 16-14 8 0 14 5 15 13-4-3-8-4-15-4s-12 1-16 5z";
  if (index % 3 === 2) return "M22 34c2-12 8-18 18-18 9 0 16 6 18 16-6-1-8-8-18-8s-14 6-18 10z";
  return "M20 33c2-11 9-17 20-17 10 0 18 6 20 16-5-6-12-8-20-8-9 0-16 3-20 9z";
}

export function TeamMark({ index }: { index: number }) {
  const palette = palettes[index % palettes.length];
  return (
    <svg className="team-mark" viewBox="0 0 80 80" aria-hidden="true">
      <rect width="80" height="80" rx="40" fill={palette.wash} />
      <path d="M14 70c5-16 16-24 26-24s21 8 26 24" fill={palette.ink} />
      <circle cx="40" cy="34" r="14" fill={palette.face} />
      <path d={hairPath(index)} fill={palette.ink} />
      <circle cx="34" cy="34" r="1.4" fill={palette.ink} />
      <circle cx="46" cy="34" r="1.4" fill={palette.ink} />
      <path d="M35 40c2 2 8 2 10 0" fill="none" stroke={palette.ink} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
