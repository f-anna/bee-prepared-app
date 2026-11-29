/**
 * PLACEHOLDER LOGO. The team has not designed the Bee Prepared mark yet.
 * Swap this component (and public/favicon.svg) for the final logo.
 */
export function LogoPlaceholder({ size = 96, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Bee Prepared logo (placeholder)"
      className={className}
    >
      <path
        d="M32 3 57 17.5v29L32 61 7 46.5v-29Z"
        fill="var(--honey)"
        stroke="#3B2410"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <ellipse cx="24" cy="23" rx="7" ry="5" fill="#FFFCF2" stroke="#3B2410" strokeWidth="2.5" transform="rotate(-25 24 23)" />
      <ellipse cx="40" cy="23" rx="7" ry="5" fill="#FFFCF2" stroke="#3B2410" strokeWidth="2.5" transform="rotate(25 40 23)" />
      <ellipse cx="32" cy="36" rx="9" ry="12" fill="#3B2410" />
      <path d="M23.5 32h17M23 38h18" stroke="var(--honey)" strokeWidth="3" />
    </svg>
  )
}
