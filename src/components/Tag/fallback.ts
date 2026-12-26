/** El muñeco sin WebGL: el video grabado con scripts/muneco o, si no se puede reproducir, su cuadro final. */
import still from './muneco.webp'
import clip from './muneco.webm'
import { T } from './reveal'

export interface Recording {
  /** Segundo del video; undefined cuando solo queda la imagen y el reloj lo lleva quien llama. */
  time(): number | undefined
  play(on: boolean): void
  dispose(): void
}

/** `jump` avisa hasta qué segundo hay que adelantar la firma. */
export function createRecording(host: HTMLElement, from: number, jump: (to: number) => void): Recording {
  let video: HTMLVideoElement | null = null
  let image: HTMLImageElement | null = null
  let dead = false

  // Sin video la firma se pinta sola
  const showStill = () => {
    if (dead || image) return
    video?.remove()
    video = null
    image = new Image()
    image.alt = ''
    image.src = still
    host.append(image)
    jump(T.shake)
  }

  // Safari (y todo iOS) no lee el alfa de VP9 y pintaría fondo negro; canPlayType no lo delata
  if (from >= T.end || navigator.vendor.startsWith('Apple')) showStill()
  else {
    video = document.createElement('video')
    video.muted = video.playsInline = true
    video.onended = () => jump(T.end)
    video.onerror = showStill
    video.src = clip
    video.currentTime = from
    host.append(video)
    // Una descarga colgada no dispara error
    window.setTimeout(() => video && video.readyState < 2 && showStill(), 6000)
  }

  return {
    time: () => video?.currentTime,
    play(on) {
      if (!on) video?.pause()
      // AbortError es una pausa que llegó antes de arrancar
      else video?.play().catch((error: Error) => error.name !== 'AbortError' && showStill())
    },
    dispose() {
      dead = true
      video?.pause()
      video?.remove()
      image?.remove()
    },
  }
}
