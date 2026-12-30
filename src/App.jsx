import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Carousel from './components/Carousel/Carousel.jsx'
import ProjectGrid from './components/ProjectGrid/ProjectGrid.jsx'
import ThemeToggle from './components/ThemeToggle/ThemeToggle.jsx'
import ViewSwitch from './components/ViewSwitch/ViewSwitch.jsx'
import { projects } from './data/projects.js'
import { site } from './data/site.js'
import './App.css'

const VIEWS = [
  { value: 'showcase', label: site.views.showcase },
  { value: 'grid', label: site.views.grid },
]

// The open project keeps this name in both views, so the browser can carry its
// picture from the stage to its card and back.
const WINDOW = 'project-window'

// Handy for linking straight to a state: ?view=grid, ?slide=3, ?timer=off
const params = new URLSearchParams(window.location.search)
const initialView = params.get('view') === 'grid' ? 'grid' : 'showcase'
const initialIndex = Math.min(projects.length, Math.max(1, Number(params.get('slide')) || 1)) - 1
const timerOn = params.get('timer') !== 'off'

export default function App() {
  const [view, setView] = useState(initialView)
  const [openIndex, setOpenIndex] = useState(initialIndex)

  // The browser applies a view change a frame after the click, so `view` can be
  // out of date when clicks come quickly. This is where the last one pointed.
  const requestedView = useRef(initialView)
  const main = useRef(null)

  function show(nextView, nextIndex = openIndex) {
    if (nextView === requestedView.current) return
    requestedView.current = nextView

    // Committed before the browser looks at the old view, so that the picture it
    // picks up is the one that was pressed.
    flushSync(() => setOpenIndex(nextIndex))

    const apply = () => {
      flushSync(() => setView(nextView))
      // The open slide may lie further down the table than the screen shows.
      main.current?.querySelector(`[style*="${WINDOW}"]`)?.scrollIntoView({ block: 'nearest' })
    }

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (calm || !document.startViewTransition) {
      apply()
      return
    }
    // `ready` rejects when the next click cuts this move short, or when the tab
    // is hidden. The view has changed all the same, so there is nothing to do.
    document.startViewTransition(apply).ready.catch(() => {})
  }

  return (
    <div className="app" data-view={view}>
      <header className="app__header">
        <h1 className="app__title">{site.title}</h1>
        <div className="app__tools">
          <ViewSwitch label={site.viewSwitchLabel} value={view} onChange={show} options={VIEWS} />
          <ThemeToggle />
        </div>
      </header>
      <main className="app__main" ref={main}>
        {view === 'showcase' ? (
          <Carousel
            items={projects}
            defaultIndex={openIndex}
            onChange={setOpenIndex}
            autoplay={timerOn}
            label={site.carousel.label}
            viewTransitionName={WINDOW}
          />
        ) : (
          <ProjectGrid
            items={projects}
            activeIndex={openIndex}
            onOpen={(index) => show('showcase', index)}
            viewTransitionName={WINDOW}
          />
        )}
      </main>
      <footer className="app__footer">
        {site.builtBy.lead}{' '}
        <a className="app__maker" href={site.builtBy.href} target="_blank" rel="noopener">
          {site.builtBy.name}
        </a>
      </footer>
    </div>
  )
}
