export function SkillIcon({ icon }: { icon: string }) {
  return <svg className="skill-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <use href={`/images/skills/icons.svg#${icon}`} />
  </svg>;
}
