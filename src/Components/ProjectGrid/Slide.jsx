import { useId, useRef, useState } from 'react'
import { site } from '../../data/site.js'
import { useLoupe } from './useLoupe.js'

// How each slide was put down: degrees off square, and a nudge in pixels. Fixed
// by position, so a slide never moves between renders. Seven entries, so that
// columns of two, three or four do not repeat the same tilt down the table.
const PLACEMENTS = [
  [-1.3, 0, 4],
  [0.9, 3, -5],
  [-0.6, -3, 7],
  [-1.4, 2, 0],
  [1.1, -2, -4],
  [-0.7, 4, 6],
  [0.6, 1, -3],
]

/**
 * One slide: a card mount with a film window, and a paper caption strip whose
 * top edge is tucked under it. Lifting the mount uncovers what a press does.
 */
export default function Slide({ item, index, facts, onOpen, viewTransitionName }) {
  const id = useId()
  const windowRef = useRef(null)
  const lensRef = useRef(null)
  // The lens needs the large picture. Fetch it only once a pointer turns up.
  const [inspected, setInspected] = useState(false)
  const loupe = useLoupe(windowRef, lensRef)

  const [tilt, x, y] = PLACEMENTS[index % PLACEMENTS.length]
  const small = item.imageSmall ?? item.image

  return (
    <li
      className="table-slide"
      style={{ '--tilt': `${tilt}deg`, '--x': `${x}px`, '--y': `${y}px`, '--accent': item.accent }}
    >
      <button
        type="button"
        className="table-slide__button"
        aria-label={`${item.title}. ${site.grid.open}`}
        aria-describedby={`${id}-facts ${id}-summary ${id}-picture`}
        onClick={() => onOpen(index)}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch') setInspected(true)
        }}
        onPointerMove={loupe.onPointerMove}
        onPointerLeave={loupe.onPointerLeave}
      >
        <span className="table-slide__strip">
          <span className="table-slide__open">{site.grid.open}</span>
          <span className="table-slide__summary" id={`${id}-summary`}>
            {item.summary}
          </span>
        </span>

        <span className="table-slide__mount">
          <span className="table-slide__title">{item.title}</span>
          <span className="table-slide__window" ref={windowRef} style={{ viewTransitionName }}>
            <img
              className="table-slide__film"
              id={`${id}-picture`}
              src={small}
              alt={item.alt ?? ''}
              loading="lazy"
              decoding="async"
            />
          </span>
          <span className="table-slide__print">
            <span className="table-slide__dot" />
            <span className="table-slide__facts">
              <span className="table-slide__kind">{item.kind}</span>
              {item.credit && <span className="table-slide__credit">{item.credit}</span>}
            </span>
            <span className="table-slide__stamp">
              <span className="table-slide__number">{String(index + 1).padStart(2, '0')}</span>
              <span>{item.year}</span>
            </span>
          </span>
          <span className="table-slide__lens" ref={lensRef}>
            {inspected && (
              <img
                className="table-slide__film table-slide__film--magnified"
                src={item.image}
                alt=""
                style={{ backgroundImage: `url("${small}")` }}
              />
            )}
          </span>
        </span>
        <span hidden id={`${id}-facts`}>
          {facts}
        </span>
      </button>
    </li>
  )
}
