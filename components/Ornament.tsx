export function Sprig({ className = '' }: { className?: string }) {
  return <svg className={className} width="44" height="66" viewBox="0 0 44 66" fill="none" aria-hidden="true">
    <path d="M22 61C17 43 28 27 22 6M21 47C11 44 7 35 9 30C18 30 22 37 21 47ZM22 35C31 32 35 24 33 19C25 21 21 26 22 35ZM23 22C16 21 12 14 13 9C21 10 24 15 23 22ZM21 57C30 54 35 47 33 42C25 43 20 49 21 57Z" stroke="currentColor" strokeWidth="1.2" />
    <path d="M22 9C18 5 21 2 23 2C26 5 26 7 22 9Z" fill="currentColor" />
  </svg>;
}

export function SoundIcon({ muted }: { muted: boolean }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
    <path d="M11 5 6 9H3v6h3l5 4V5Z" />
    {muted ? <path d="m16 9 6 6m0-6-6 6" /> : <><path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14" /></>}
  </svg>;
}
