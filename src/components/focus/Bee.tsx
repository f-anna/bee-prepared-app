import cappedBee from '../../../cropped_bee.png'
import flyingBee from '../../../flying_bee.png'

const SRC = { capped: cappedBee, flying: flyingBee }

/**
 * The app's bee character, facing the viewer. Decorative unless a label is given.
 * - capped (default): the bee in its graduation cap, used around the app
 * - flying: the bee in flight, for the splash fly-in and the focus timer
 */
export function Bee({
  size = 40,
  variant = 'capped',
  label,
  className = '',
}: {
  size?: number
  variant?: keyof typeof SRC
  label?: string
  className?: string
}) {
  return (
    <img
      src={SRC[variant]}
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
