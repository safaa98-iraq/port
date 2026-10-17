import type { ReactNode } from 'react';

export function SelectionFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`selection-frame ${className}`}>
    {children}
    <span className="selection-decoration" aria-hidden="true">
      {['tl','tc','tr','ml','mr','bl','bc','br'].map(position => <span key={position} className={`selection-handle ${position}`} />)}
      <span className="selection-stem" /><span className="selection-rotation" />
    </span>
  </div>;
}

export function FolderGraphic({ outline = false, className = '' }: { outline?: boolean; className?: string }) {
  return <svg className={`folder-graphic ${className}`} viewBox="0 0 800 520" fill="none" aria-hidden="true">
    <path d="M43 45Q43 30 59 30H236L291 80H724Q740 80 740 96L680 446Q677 463 660 463H61Q43 463 43 445Z" stroke="currentColor" strokeWidth={outline ? 5 : 25} strokeLinejoin="round" />
    <path d="M43 449 120 136Q123 123 141 123H774Q791 123 786 142L712 481Q709 497 691 497H64Q39 497 43 449Z" fill={outline ? 'var(--color-ink)' : 'currentColor'} stroke="currentColor" strokeWidth={outline ? 5 : 8} strokeLinejoin="round" />
  </svg>;
}

export function Arrow({ diagonal = false, className = '' }: { diagonal?: boolean; className?: string }) {
  return <span className={`arrow ${className}`} aria-hidden="true">{diagonal ? '↗' : '↘'}</span>;
}
