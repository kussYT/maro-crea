export function HomeArrow({ plain = false }: { plain?: boolean }) {
  return (
    <span className={plain ? 'home-arrow is-plain' : 'home-arrow'} aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M4 12h15m-6-6 6 6-6 6" />
      </svg>
    </span>
  )
}
