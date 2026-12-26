/** Original SciLab LK bench mark: a flask inside a hexagon, teal to amber. */
export default function BenchLogo() {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
      <defs>
        <linearGradient id="bench-logo" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#3ff0d0" /><stop offset="1" stopColor="#ffb14a" /></linearGradient>
      </defs>
      <path d="M20 2 35.6 11v18L20 38 4.4 29V11Z" fill="#0d2a31" stroke="url(#bench-logo)" strokeWidth="2.2" />
      <path d="M16.5 10h7M18 10v8l-7 11.5h18L22 18v-8" fill="none" stroke="#dffdf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14.6 24h10.8l3 5H11.6Z" fill="url(#bench-logo)" />
    </svg>
  );
}
