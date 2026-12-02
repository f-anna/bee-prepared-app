/** The app's bee character (public/bee.png), facing the viewer. Decorative unless a label is given. */
export function Bee({ size = 40, label, className = '' }: { size?: number; label?: string; className?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}bee.png`}
      width={size}
      height={size}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      draggable={false}
      // fixed size: the base max-width: 100% would shrink it near a container edge
      style={{ width: size, height: size, maxWidth: 'none', flexShrink: 0 }}
      className={className}
    />
  )
}
