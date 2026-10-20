export function Flower({ className = '' }: { className?: string }) {
  return <svg className={`flower-doodle ${className}`} viewBox="0 0 100 100" fill="none" aria-hidden="true"><g fill="#e9a397" stroke="#263c52" strokeWidth="2.5">{[0, 60, 120, 180, 240, 300].map(angle => <ellipse key={angle} cx="50" cy="26" rx="13" ry="23" transform={`rotate(${angle} 50 50)`} />)}<circle cx="50" cy="50" r="13" fill="#f2d67c" /></g></svg>;
}
export function Sparkle({ className = '' }: { className?: string }) {
  return <svg className={`sparkle-doodle ${className}`} viewBox="0 0 80 100" fill="none" aria-hidden="true"><path d="M40 3 50 35 76 49 51 60 40 96 29 61 4 49 29 36Z" fill="#789abb" stroke="#263c52" strokeWidth="3" strokeLinejoin="round" /><path d="m40 3 1 45 35 1M4 49h37l-1 47" stroke="#263c52" strokeWidth="2" /></svg>;
}
export function CodeDoodle() {
  return <svg className="code-doodle" viewBox="0 0 240 175" fill="none" aria-hidden="true"><rect x="22" y="15" width="195" height="132" rx="9" fill="#294258" stroke="#263c52" strokeWidth="4" /><path d="M23 40h194" stroke="#263c52" strokeWidth="4" /><circle cx="37" cy="28" r="4" fill="#e9a397" /><circle cx="50" cy="28" r="4" fill="#f2d67c" /><circle cx="63" cy="28" r="4" fill="#aac2b2" /><path d="m90 73-22 20 22 17m56-37 22 20-22 17m-18-47-17 59" stroke="#b3ccdf" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><path d="M7 148h225l-15 15H23Z" fill="#789abb" stroke="#263c52" strokeWidth="4" strokeLinejoin="round" /></svg>;
}
