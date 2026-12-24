/** The striped seed from the meadow, sized like an emoji. */
export function SeedIcon({ isGolden = false }: { isGolden?: boolean }) {
  const [shell, stripe] = isGolden ? ['#ffc425', '#fff0a8'] : ['#2b2320', '#fff3dc']
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden>
      <path d="M12 1C16 6 19 11 19 16a7 7 0 0 1-14 0C5 11 8 6 12 1Z" fill={shell} stroke="#fff3dc" strokeWidth="1" />
      <path d="M12 4v18M9 8.5C7.7 12 7.5 17 8.5 21M15 8.5c1.3 3.5 1.5 8.5 .5 12.5" fill="none" stroke={stripe} strokeWidth="1.7" />
    </svg>
  )
}
