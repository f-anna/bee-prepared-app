/** The app's bee character, drawn facing right. Decorative unless a label is given. */
export function Bee({ size = 40, label, className = '' }: { size?: number; label?: string; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {/* wings */}
      <ellipse cx="20" cy="13" rx="8" ry="6" fill="#FFFCF2" stroke="#3B2410" strokeWidth="2" transform="rotate(-20 20 13)" opacity="0.95" />
      <ellipse cx="28" cy="12" rx="7" ry="5" fill="#FFFCF2" stroke="#3B2410" strokeWidth="2" transform="rotate(20 28 12)" opacity="0.95" />
      {/* body */}
      <ellipse cx="22" cy="28" rx="13" ry="9.5" fill="#F5B301" stroke="#3B2410" strokeWidth="2" />
      <path d="M17 19.5v17M24 18.6v18.8" stroke="#3B2410" strokeWidth="3.4" />
      <path d="M9.2 28 5 28" stroke="#3B2410" strokeWidth="2" strokeLinecap="round" />
      {/* head */}
      <circle cx="36.5" cy="27" r="6" fill="#3B2410" />
      <circle cx="38.5" cy="25.5" r="1.4" fill="#FFFCF2" />
      <path d="M37 21c1-3 3-4.5 5-5M39 22c2-2 4-2.5 6-2" stroke="#3B2410" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  )
}
