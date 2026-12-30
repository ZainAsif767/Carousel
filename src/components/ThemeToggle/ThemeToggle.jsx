import { useEffect, useState } from 'react'
import { site } from '../../data/site.js'
import './ThemeToggle.css'

function systemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * The switch on the wall for the room's lights. Follows the system until
 * pressed, then remembers the choice.
 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? systemTheme())
  const [chosen, setChosen] = useState(() => Boolean(document.documentElement.dataset.theme))

  useEffect(() => {
    if (chosen) return
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const follow = () => setTheme(systemTheme())
    query.addEventListener('change', follow)
    return () => query.removeEventListener('change', follow)
  }, [chosen])

  // index.html has one theme-color per system theme. A choice made here
  // overrules the system, so only the matching one may apply.
  useEffect(() => {
    if (!chosen) return
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.media = meta.dataset.room === theme ? 'all' : 'not all'
    }
  }, [chosen, theme])

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Private browsing: the choice lasts for this visit only.
    }
    setChosen(true)
    setTheme(next)
  }

  return (
    <button
      type="button"
      className="light-switch"
      data-lights={theme === 'dark' ? 'off' : 'on'}
      aria-label={theme === 'dark' ? site.lights.turnOn : site.lights.turnOff}
      onClick={toggle}
    >
      <span className="light-switch__plate">
        <span className="light-switch__slot">
          <span className="light-switch__stem" />
          <span className="light-switch__tip" />
        </span>
      </span>
    </button>
  )
}
