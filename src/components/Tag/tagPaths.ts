/**
 * Firma «ARIOT117» como trazos de línea central. Se dibujan derechos (línea base y=560, altura hasta y=370)
 * y `place` los inclina y acomoda en el lienzo.
 */
export const VIEW = { w: 1000, h: 760, floor: 720 }

export const STROKES = [
  // A: el travesaño sale disparado hacia la R
  'M40 572 C68 510 102 425 138 366 C142 410 140 490 154 560 C132 515 92 492 60 500 C100 514 150 498 186 468',
  'M196 566 C196 505 200 440 204 376 C236 356 292 362 282 414 C272 458 228 472 204 466 C236 476 248 520 268 550 C280 566 298 556 312 532',
  // I con sus dos barras, para que no se confunda con un 1
  'M322 388 C346 382 372 378 398 368 M364 380 C356 440 348 505 341 556 M314 568 C332 564 354 558 374 550',
  'M452 380 C408 372 386 440 390 505 C394 576 454 576 476 512 C500 440 488 370 444 376 C428 379 420 392 424 406',
  'M492 396 C530 368 576 390 626 358',
  'M564 374 C558 432 548 506 540 564',
  // 117 con aire de sobra entre los unos y el siete
  'M626 408 C640 396 654 382 668 368 C658 430 648 500 642 562',
  'M728 408 C742 396 756 382 770 368 C760 430 750 500 744 562',
  'M806 394 C834 366 874 392 922 366 C888 432 850 500 822 566',
  'M822 470 C842 458 864 476 892 460',
  // Línea de remate
  'M62 606 C230 640 500 592 730 600 C806 604 862 592 906 560 C894 588 880 602 856 612',
]

/** Escurridos: nacen al terminar el trazo `after`. Cruzan la línea de remate, así que esperan a que exista. */
export const DRIPS = [
  { after: 10, x: 154, y: 556, len: 70 },
  { after: 10, x: 420, y: 562, len: 96 },
  { after: 10, x: 610, y: 602, len: 58 },
]

const K = { x: 0.722, y: 1.2, slant: 0.2, rise: 0.04 }

export function place(x: number, y: number): [number, number] {
  return [28 + (x - 40) * K.x + (560 - y) * K.slant, 560 + (y - 560) * K.y - (x - 430) * K.rise]
}

/** Aplica `place` a un path de comandos absolutos M/C (cada número va en pares x y). */
export function placePath(d: string): string {
  return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => place(+x, +y).map((n) => n.toFixed(1)).join(' '))
}
