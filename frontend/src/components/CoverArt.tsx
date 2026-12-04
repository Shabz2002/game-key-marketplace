type Props = { name: string; className?: string }

// Makes a number from 0 to 359 from the name, so each game always gets the same color
function hueFromText(text: string): number {
  let hash = 0
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) % 360
  return hash
}

export default function CoverArt({ name, className = '' }: Props) {
  const hue = hueFromText(name)

  return (
    <div
      role="img"
      aria-label={name}
      className={`flex flex-col items-center justify-center gap-3 overflow-hidden p-4 text-center text-white ${className}`}
      style={{
        background: `linear-gradient(145deg, hsl(${hue} 70% 38%), hsl(${(hue + 50) % 360} 65% 16%))`,
      }}
    >
      <span className="text-xl font-extrabold leading-tight drop-shadow">{name}</span>
      <span className="rounded-full bg-black/30 px-3 py-1 text-xs font-semibold">Digital key</span>
    </div>
  )
}