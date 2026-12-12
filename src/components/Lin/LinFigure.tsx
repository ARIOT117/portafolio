import styles from './LinFigure.module.css'

export type LinMood = 'idle' | 'happy' | 'thinking' | 'success' | 'error'
export type LinAnim = 'still' | 'idle' | 'wave' | 'think' | 'cheer' | 'dizzy' | 'walk'

const CYAN = '#22D3EE'
const ORANGE = '#F97316'
const ARC = { stroke: CYAN, strokeWidth: 6, fill: 'none', strokeLinecap: 'round' } as const

/** Ojos de cada estado, copiados de los SVG oficiales (coordenadas de la cara, que se traslada a 40,78). */
const EYES: Record<LinMood, React.ReactNode> = {
  idle: (
    <>
      <circle cx="34" cy="41" r="13" fill={CYAN} />
      <circle cx="106" cy="41" r="13" fill={CYAN} />
    </>
  ),
  happy: (
    <>
      <path d="M19 46 Q34 28 49 46" {...ARC} />
      <path d="M91 46 Q106 28 121 46" {...ARC} />
    </>
  ),
  thinking: (
    <>
      <rect x="18" y="37" width="32" height="8" rx="4" fill={CYAN} />
      <rect x="90" y="37" width="32" height="8" rx="4" fill={CYAN} />
    </>
  ),
  success: null,
  error: (
    <>
      <path d="M23 30 L45 52" {...ARC} />
      <path d="M45 30 L23 52" {...ARC} />
      <path d="M95 30 L117 52" {...ARC} />
      <path d="M117 30 L95 52" {...ARC} />
    </>
  ),
}
EYES.success = EYES.happy

const SPARKS = [
  { x: 22, y: 70, dx: -8, dy: -10, c: CYAN, d: 0 },
  { x: 198, y: 66, dx: 8, dy: -10, c: ORANGE, d: 0.15 },
  { x: 8, y: 150, dx: -8, dy: 0, c: ORANGE, d: 0.3 },
  { x: 212, y: 150, dx: 8, dy: 0, c: CYAN, d: 0.1 },
  { x: 60, y: 14, dx: -6, dy: -8, c: CYAN, d: 0.25 },
  { x: 166, y: 12, dx: 6, dy: -8, c: ORANGE, d: 0.4 },
]

/**
 * Lin del kit de marca de Mi Linux: mismos trazos, colores y proporciones que los SVG oficiales
 * (assets/lin), separados en grupos que el CSS anima con transform y opacity.
 */
export default function LinFigure({ mood, anim, className }: { mood: LinMood; anim: LinAnim; className?: string }) {
  return (
    <svg
      className={`${styles.lin} ${className ?? ''}`}
      data-mood={mood}
      data-anim={anim}
      viewBox="0 0 220 250"
      aria-hidden
      focusable="false"
    >
      <g className={styles.body}>
        <g transform="translate(90,3)">
          <g className={styles.antenna} style={{ transformOrigin: '20px 55px' }}>
            <line x1="20" y1="55" x2="20" y2="20" stroke={CYAN} strokeWidth="3" />
            <circle className={styles.orb} cx="20" cy="12" r="10" fill={CYAN} />
          </g>
        </g>
        <g transform="translate(0,40)">
          <path d="M110 20 C170 20 200 80 200 140 C200 190 170 210 110 210 C50 210 20 190 20 140 C20 80 50 20 110 20Z" fill="#0B0F14" />
        </g>
        <g transform="translate(40,78)">
          <path
            d="M70,102 C100,102 113,98 122,88 C133,76 140,64 140,52 C140,40 138,28 130,16 C122,6 116,0 107,0 C95,0 82,4 74,10 C71,13 71,15 70,18 C69,15 69,13 66,10 C58,4 45,0 33,0 C24,0 18,6 10,16 C2,28 0,40 0,52 C0,64 7,76 18,88 C27,98 40,102 70,102Z"
            fill="#FFFFFF"
          />
        </g>
        <g transform="translate(40,78)">
          <g className={styles.eyes}>{EYES[mood]}</g>
        </g>
        <g transform="translate(98,135)">
          <path d="M12 18 L0 4 L24 4Z" fill={ORANGE} />
        </g>
      </g>
      {anim === 'cheer' &&
        SPARKS.map((s, i) => (
          <g key={i} transform={`translate(${s.x},${s.y})`}>
            <rect
              className={styles.spark}
              x="-5"
              y="-5"
              width="10"
              height="10"
              rx={i % 2 ? 5 : 2}
              fill={s.c}
              style={{ '--dx': `${s.dx}px`, '--dy': `${s.dy}px`, animationDelay: `${s.d}s` } as React.CSSProperties}
            />
          </g>
        ))}
    </svg>
  )
}
