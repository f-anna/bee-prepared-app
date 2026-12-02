export function Logo({ size = 96, className = '' }: { size?: number; className?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}logo.png`}
      width={size}
      height={size}
      alt="Bee Prepared logo"
      draggable={false}
      className={className}
    />
  )
}
