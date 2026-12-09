export function SpiceMeter({ level }: { level: number }) {
  const label = ["Không cay", "Cay nhẹ", "Cay vừa", "Rất cay"][level] ?? "";
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`Độ cay: ${label}`}>
      {[1, 2, 3].map((i) => (
        <svg key={i} viewBox="0 0 24 24" className={`h-4 w-4 ${i <= level ? "text-[#ff5a3c]" : "text-cream/20"}`} aria-hidden>
          <path d="M5 15c1.5-6 7-9 13-8-2 3.5-5.5 9.5-12 10z" fill="currentColor" />
          <path d="M18 7c1-2 2.5-2.5 3.5-4" stroke="#5c9a1b" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      ))}
      <span className="text-xs text-cream/70">{label}</span>
    </span>
  );
}
