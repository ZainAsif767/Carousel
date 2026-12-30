import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { describeProject } from '../../data/projects.js'
import { site } from '../../data/site.js'
import { ChevronLeft, ChevronRight, Pause, Play } from '../icons.jsx'
import './Carousel.css'

const MAX_THUMBS = 3
const SWIPE_DISTANCE = 48
const words = site.carousel

const mod = (value, length) => ((value % length) + length) % length

/** Where a slide belongs, given how many steps it is ahead of the open one. */
function placement(offset, thumbCount) {
  if (offset === 0) return 'active'
  return offset <= thumbCount ? 'thumb' : 'hidden'
}

/**
 * Where a slide is right now. Same as its placement, except that pictures being
 * covered stay on the screen, underneath, until the new one has landed.
 */
function stateOf(nav, i, count, thumbCount) {
  if (i !== nav.index && !nav.landed && nav.beneath.includes(i)) return 'covered'
  return placement(mod(i - nav.index, count), thumbCount)
}

/**
 * The next navigation state.
 *
 * - `was`: state, slot and door of every slide before the move, to pick its motion.
 * - `returning`: the open picture shrinks back into its mount and uncovers the
 *   new one. Otherwise the new picture lands on top of the old.
 * - `beneath`: pictures the new one lands on, oldest first. More than one when
 *   someone clicks faster than the projector moves.
 * - `landed`: the move is over and the covered slides may rejoin the row.
 */
function advance(nav, target, { count, thumbCount, calm }) {
  if (target === nav.index) return nav
  const was = Array.from({ length: count }, (_, i) => ({
    state: stateOf(nav, i, count, thumbCount),
    slot: mod(i - nav.index, count),
    door: doorOf(nav, i, count, thumbCount),
  }))
  const returning =
    !calm &&
    was[target].state !== 'thumb' &&
    placement(mod(nav.index - target, count), thumbCount) === 'thumb'
  const beneath = [...(nav.landed ? [] : nav.beneath), ...(returning ? [] : [nav.index])].filter(
    (i) => i !== target,
  )
  return { index: target, was, returning, beneath, landed: beneath.length === 0 }
}

/**
 * How a slide gets from its old state to its new one. Moves without a name are
 * plain CSS transitions; see the matching rules in Carousel.css.
 */
function motionOf(nav, i, state) {
  if (i !== nav.index && nav.beneath.includes(i)) {
    return nav.landed && state === 'thumb' ? 'rejoin' : undefined
  }
  const before = nav.was[i]?.state ?? state
  if (before === state) return undefined
  if (state === 'active') {
    if (before === 'thumb') return 'expand'
    return nav.returning ? 'reveal' : 'fade'
  }
  if (state === 'thumb') return before === 'active' ? 'return' : 'enter'
  return before === 'thumb' ? 'exit' : undefined
}

/**
 * Which way a slide comes into the row or leaves it. The far end is open to the
 * side; the other slots can only be reached from below, through the machine.
 * A slide in the row keeps its door, so that its entrance plays on undisturbed
 * if the row moves again meanwhile.
 */
function doorOf(nav, i, count, thumbCount) {
  const state = stateOf(nav, i, count, thumbCount)
  const motion = motionOf(nav, i, state)
  const before = nav.was[i]
  if (motion === 'exit') return before.slot === thumbCount ? 'side' : 'below'
  if (state !== 'thumb') return undefined
  const side = mod(i - nav.index, count) === thumbCount ? 'side' : 'below'
  if (motion === 'enter') return side
  if (motion === 'rejoin') return `${side}-late`
  return before?.state === 'thumb' ? before.door : undefined
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

function usePageVisible() {
  const [visible, setVisible] = useState(() => !document.hidden)
  useEffect(() => {
    const update = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  return visible
}

/**
 * A slide projector. The open project is the picture on the screen; the next few
 * wait as slide mounts standing in the machine. When a mount's turn comes, its
 * card drops into the projector and its window opens to fill the screen.
 *
 * @param {object} props
 * @param {import('../../data/projects.js').Project[]} props.items
 * @param {number} [props.defaultIndex]   Slide to open first.
 * @param {(index: number) => void} [props.onChange]
 * @param {boolean} [props.autoplay]      Advance on a timer. Off for people who ask for reduced motion.
 * @param {number} [props.interval]       Milliseconds each slide stays open.
 * @param {string} [props.label]          Accessible name for the carousel.
 * @param {string} [props.viewTransitionName]
 */
export default function Carousel({
  items,
  defaultIndex = 0,
  onChange,
  autoplay = true,
  interval = 7000,
  label = words.label,
  viewTransitionName,
}) {
  const count = items.length
  const [nav, setNav] = useState(() => ({
    index: mod(defaultIndex, Math.max(count, 1)),
    was: [],
    returning: false,
    beneath: [],
    landed: true,
  }))
  const reducedMotion = usePrefersReducedMotion()
  const pageVisible = usePageVisible()
  const [wantsTimer, setWantsTimer] = useState(autoplay)
  const [userToggledTimer, setUserToggledTimer] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const stage = useRef(null)
  const focusedMount = useRef(null)
  const swipe = useRef(null)
  const swallowClick = useRef(false)

  const { index } = nav
  // Leave one slide out of sight so the one being covered has somewhere to go.
  const thumbCount = Math.max(0, Math.min(MAX_THUMBS, count <= 2 ? count - 1 : count - 2))

  const playing = count > 1 && wantsTimer && (userToggledTimer || !reducedMotion)
  const held = hovered || focusWithin || !pageVisible

  const move = useCallback(
    (targetFrom) =>
      setNav((current) =>
        advance(current, mod(targetFrom(current.index), count), {
          count,
          thumbCount,
          calm: reducedMotion,
        }),
      ),
    [count, thumbCount, reducedMotion],
  )
  const goTo = (target) => move(() => target)
  const step = (delta) => move((current) => current + delta)

  useEffect(() => {
    onChange?.(index)
  }, [index, onChange])

  // A mount stops being a button when it leaves the row. If it had focus, pass
  // that to the mount now standing in its place, so that repeated Enter or arrow
  // keys keep working however the slide was changed.
  useLayoutEffect(() => {
    const slide = focusedMount.current?.closest('.slide')
    if (!slide || slide.dataset.state === 'thumb') return
    const slot = nav.was[[...slide.parentElement.children].indexOf(slide)]?.slot
    const waiting = [...stage.current.querySelectorAll('.slide[data-state="thumb"]')]
    const heir = waiting.find((other) => Number(other.dataset.slot) === slot) ?? waiting[0]
    const target = heir?.querySelector('.mount') ?? stage.current
    target.focus({ preventScroll: true })
  }, [nav])

  // Asking the browser when the picture has landed, rather than keeping a second
  // clock here, means an interrupted or skipped transition cannot strand a slide.
  useEffect(() => {
    if (nav.landed) return undefined
    let current = true
    const pictures = stage.current.querySelectorAll(
      ':is([data-motion="expand"], [data-motion="return"], [data-motion="fade"]) > .slide__picture',
    )
    const moves = [...pictures].flatMap((picture) => picture.getAnimations())
    Promise.allSettled(moves.map((animation) => animation.finished)).then(() => {
      if (current) setNav((latest) => (latest === nav ? { ...latest, landed: true } : latest))
    })
    return () => {
      current = false
    }
  }, [nav])

  if (count === 0) return null

  function handleKeyDown(event) {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'ArrowRight') step(1)
    else if (event.key === 'ArrowLeft') step(-1)
    else if (event.key === 'Home') goTo(0)
    else if (event.key === 'End') goTo(count - 1)
    else return
    event.preventDefault()
  }

  function handlePointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  function handlePointerUp(event) {
    const start = swipe.current
    swipe.current = null
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return
    // A drag that ends over a mount or link should not also click it.
    swallowClick.current = true
    setTimeout(() => (swallowClick.current = false), 0)
    step(dx < 0 ? 1 : -1)
  }

  function handleClickCapture(event) {
    if (!swallowClick.current) return
    event.preventDefault()
    event.stopPropagation()
  }

  function handleFocus(event) {
    focusedMount.current = event.target.closest('.mount')
    setFocusWithin(event.target.matches(':focus-visible'))
  }

  function handleBlur(event) {
    focusedMount.current = null
    if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false)
  }

  function toggleTimer() {
    setUserToggledTimer(true)
    setWantsTimer(!playing)
  }

  return (
    <section
      className="carousel"
      aria-roledescription="carousel"
      aria-label={label}
      style={{ '--interval': `${interval}ms` }}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={stage}
        className="stage"
        tabIndex={-1}
        data-held={held}
        style={{ '--thumbs': thumbCount, viewTransitionName }}
        onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => (swipe.current = null)}
        onClickCapture={handleClickCapture}
      >
        <ul className="slides">
          {items.map((item, i) => {
            const offset = mod(i - index, count)
            const state = stateOf(nav, i, count, thumbCount)
            const motion = motionOf(nav, i, state)
            const slot = motion === 'exit' ? nav.was[i].slot : offset
            return (
              <li
                key={item.id}
                className="slide"
                data-state={state}
                data-motion={motion}
                data-slot={slot}
                data-door={doorOf(nav, i, count, thumbCount)}
                style={{ '--slot': slot, '--depth': nav.beneath.indexOf(i) }}
              >
                <button
                  type="button"
                  className="mount"
                  aria-label={words.open(item.title, i + 1, count)}
                  inert={state !== 'thumb'}
                  onClick={() => goTo(i)}
                >
                  <span className="mount__card" />
                  <span className="mount__stamp">
                    <span>{i + 1}</span>
                    <span>{item.year}</span>
                  </span>
                  <span className="mount__title">{item.title}</span>
                </button>
                <div className="slide__picture">
                  <img
                    className="slide__image"
                    src={item.image}
                    srcSet={item.imageSmall ? `${item.imageSmall} 800w, ${item.image} 1920w` : undefined}
                    sizes="100vw"
                    alt={state === 'active' ? (item.alt ?? '') : ''}
                    draggable="false"
                    decoding="async"
                    fetchPriority={i === index ? 'high' : 'auto'}
                  />
                  <div className="slide__shade" />
                  <div
                    className="slide__unlit"
                    data-timer={state === 'thumb' && offset === 1 && playing}
                    onAnimationEnd={() => step(1)}
                  />
                </div>
              </li>
            )
          })}
        </ul>

        <div className="panels" aria-live={playing ? 'off' : 'polite'}>
          {items.map((item, i) => (
            <article
              key={item.id}
              className="panel"
              role="group"
              aria-roledescription="slide"
              aria-label={words.position(i + 1, count)}
              data-active={i === index}
              inert={i !== index}
            >
              <h2 className="panel__title">{item.title}</h2>
              <p className="panel__summary">{item.summary}</p>
              <p className="panel__facts">{describeProject(item)}</p>
              {item.links?.length > 0 && (
                <div className="panel__actions">
                  {item.links.map((link, linkIndex) => (
                    <a
                      key={link.label}
                      className="action"
                      data-primary={linkIndex === 0}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
              {item.credit && <p className="panel__credit">{item.credit}</p>}
            </article>
          ))}
        </div>

        {count > 1 && (
          <div className="stage-machine">
            <div className="stage-machine__group">
              <button
                type="button"
                className="stage-key"
                aria-label={words.previous}
                onClick={() => step(-1)}
              >
                <ChevronLeft />
              </button>
              <button type="button" className="stage-key" aria-label={words.next} onClick={() => step(1)}>
                <ChevronRight />
              </button>
            </div>
            <div className="stage-machine__group">
              <span className="stage-machine__slot" aria-hidden="true">
                {index + 1}/{count}
              </span>
              <button
                type="button"
                className="stage-key"
                aria-label={playing ? words.pause : words.play}
                onClick={toggleTimer}
              >
                {playing ? <Pause /> : <Play />}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
