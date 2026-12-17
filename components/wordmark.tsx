/** Logo/wordmark de CodeFoundry: SVG inline (sin imágenes externas). */
export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={`inline-flex items-center gap-2 ${className}`}>
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 shrink-0" fill="none">
      <rect width="24" height="24" rx="6" className="fill-primary" />
      <path d="M9.5 8 6 12l3.5 4M14.5 8 18 12l-3.5 4" className="stroke-primary-foreground" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="1.5" className="fill-highlight" />
    </svg>
    <span className="text-lg font-bold tracking-tight">Code<span className="text-primary">Foundry</span></span>
  </span>
}
