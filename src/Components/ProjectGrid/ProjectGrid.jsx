import { describeProject } from '../../data/projects.js'
import Slide from './Slide.jsx'
import './ProjectGrid.css'

/**
 * The most columns, up to `max`, that do not leave one slide alone on the last
 * row. Falls back to `max` when every choice would.
 */
function columnsFor(count, max) {
  for (let columns = Math.min(count, max); columns > 1; columns--) {
    if (count % columns !== 1) return columns
  }
  return Math.min(count, max)
}

/**
 * Every project as a slide lying on a light table. Pressing a slide loads it
 * into the projector.
 *
 * @param {object} props
 * @param {import('../../data/projects.js').Project[]} props.items
 * @param {(index: number) => void} props.onOpen
 * @param {number} [props.activeIndex]  The slide that the view transition lands on.
 * @param {string} [props.viewTransitionName]
 */
export default function ProjectGrid({ items, onOpen, activeIndex, viewTransitionName }) {
  return (
    <div
      className="table-top"
      style={{
        '--fit-2': columnsFor(items.length, 2),
        '--fit-3': columnsFor(items.length, 3),
        '--fit-4': columnsFor(items.length, 4),
      }}
    >
      <div className="table-top__frame">
        <ul className="table-top__surface">
          {items.map((item, i) => (
            <Slide
              key={item.id}
              item={item}
              index={i}
              facts={describeProject(item)}
              onOpen={onOpen}
              viewTransitionName={i === activeIndex ? viewTransitionName : undefined}
            />
          ))}
        </ul>
      </div>
    </div>
  )
}
