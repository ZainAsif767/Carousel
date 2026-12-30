import { useCallback, useEffect, useRef } from 'react'

/**
 * Keeps a lens over the point of the film that the pointer is on.
 *
 * The lens holds a second copy of the picture laid out in a box of exactly the
 * window's size, so `object-fit: cover` crops both alike and the only sum left
 * is where the pointer is in that box. Position goes straight to CSS variables;
 * React does not render while the pointer moves.
 *
 * The slide is lifting and straightening under the pointer when the loupe first
 * appears, and the page can scroll under a still pointer, so the window is
 * measured on every frame while the pointer is on the slide, not on every event.
 */
export function useLoupe(windowRef, lensRef) {
  const frame = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    lensRef.current?.removeAttribute('data-on')
  }, [lensRef])

  useEffect(() => stop, [stop])

  const onPointerMove = useCallback(
    (event) => {
      if (event.pointerType === 'touch') return
      pointer.current = { x: event.clientX, y: event.clientY }
      if (frame.current) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const follow = () => {
        const film = windowRef.current
        const lens = lensRef.current
        if (!film || !lens) return
        const box = film.getBoundingClientRect()
        // The picked-up slide is drawn slightly larger than it is laid out.
        const scale = box.width / film.offsetWidth
        const x = (pointer.current.x - box.left) / scale
        const y = (pointer.current.y - box.top) / scale
        const inside = x >= 0 && y >= 0 && x <= film.offsetWidth && y <= film.offsetHeight
        if (inside) {
          lens.style.setProperty('--film-w', `${film.offsetWidth}px`)
          lens.style.setProperty('--film-h', `${film.offsetHeight}px`)
          lens.style.setProperty('--film-left', `${film.offsetLeft}px`)
          lens.style.setProperty('--film-top', `${film.offsetTop}px`)
          lens.style.setProperty('--at-x', `${x}px`)
          lens.style.setProperty('--at-y', `${y}px`)
        }
        lens.toggleAttribute('data-on', inside)
        frame.current = requestAnimationFrame(follow)
      }
      frame.current = requestAnimationFrame(follow)
    },
    [windowRef, lensRef],
  )

  return { onPointerMove, onPointerLeave: stop }
}
