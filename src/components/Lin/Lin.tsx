import { useEffect, useRef, useState } from 'react'
import styles from './Lin.module.css'

export type LinPose = 'mudanza' | 'hola' | 'asomada' | 'codeando' | 'error'

/** Lin en pixel art (sprites del kit de Mi Linux, sin alterar). Solo se anima mientras está en pantalla. */
export default function Lin({ pose, className }: { pose: LinPose; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)))
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return <div ref={ref} className={`${styles.lin} ${className ?? ''}`} data-pose={pose} data-visible={visible} aria-hidden />
}
