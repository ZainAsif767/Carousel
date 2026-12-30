import caveWindow from '../assets/projects/cave-window.webp'
import caveWindowSmall from '../assets/projects/cave-window-800.webp'
import mountainLake from '../assets/projects/mountain-lake.webp'
import mountainLakeSmall from '../assets/projects/mountain-lake-800.webp'
import pinkPeaks from '../assets/projects/pink-peaks.webp'
import pinkPeaksSmall from '../assets/projects/pink-peaks-800.webp'
import seaCliffs from '../assets/projects/sea-cliffs.webp'
import seaCliffsSmall from '../assets/projects/sea-cliffs-800.webp'
import starryRidge from '../assets/projects/starry-ridge.webp'
import starryRidgeSmall from '../assets/projects/starry-ridge-800.webp'

/**
 * @typedef {object} Project
 * @property {string} id       Unique, URL-safe.
 * @property {string} title    Two or three words: it is set very large.
 * @property {string} summary  One or two sentences.
 * @property {string} kind     What it is, e.g. "Web app".
 * @property {number} year
 * @property {string[]} stack  What it was built with.
 * @property {string} image    Large cover, about 1920px wide.
 * @property {string} [imageSmall]  The same cover, about 800px wide.
 * @property {string} [alt]    Describes the cover for people who cannot see it.
 * @property {string} [accent] Any CSS colour, light enough to show on a dark picture.
 * @property {string} [credit] Who made the cover, e.g. "Photo by Jane Doe".
 * @property {{label: string, href: string}[]} [links]
 */

const SOURCE = { label: 'View the code', href: 'https://github.com/ZainAsif767/Carousel' }

// The no-break space keeps the number on the same line as the name.
const REACT = 'React\u00a019'

// Sample entries: each one describes a part of this app. Replace them with your
// own projects. The order here is the order of the slides.
/** @type {Project[]} */
export const projects = [
  {
    id: 'slide-change',
    title: 'Slide change',
    summary:
      'The next slide waits as a small mount. Its window opens until the picture fills the screen, with no stretching and no animation library.',
    kind: 'Transition',
    year: 2026,
    stack: ['CSS clip-path', 'CSS transforms', 'container queries'],
    image: caveWindow,
    imageSmall: caveWindowSmall,
    alt: 'A man sits in the mouth of a dark cave, looking out at a mountain with cloud drifting across it.',
    accent: '#a1d8fe',
    credit: 'Photo by M Venter',
    links: [
      SOURCE,
      {
        label: 'About clip-path',
        href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/clip-path',
      },
    ],
  },
  {
    id: 'timer',
    title: 'Timer',
    summary:
      'Slides change every seven seconds, and wait while you point at them, use the keyboard or switch tabs. Pause them with one button; if you ask for reduced motion, they start paused.',
    kind: 'Automatic playback',
    year: 2026,
    stack: ['CSS animations', 'the Page Visibility API', REACT],
    image: starryRidge,
    imageSmall: starryRidgeSmall,
    alt: 'A snow-covered mountain ridge under a clear night sky full of stars.',
    accent: '#cdb4c4',
    credit: 'Photo by Eberhard Grossgasteiger',
    links: [SOURCE],
  },
  {
    id: 'controls',
    title: 'Controls',
    summary:
      'Pick any waiting slide to open it, or swipe to move one along. Tab into the slides and the arrow keys work too, with Home and End for the first and last.',
    kind: 'Mouse, touch and keys',
    year: 2026,
    stack: ['Pointer Events', REACT],
    image: seaCliffs,
    imageSmall: seaCliffsSmall,
    alt: 'Steep, ridged cliffs lit gold by a low sun, with cloud on their tops and the sea beyond.',
    accent: '#eba74c',
    credit: 'Photo by Roberto Nickson',
    links: [SOURCE],
  },
  {
    id: 'light-table',
    title: 'Light table',
    summary:
      'See every slide on one page, then pick one to open it in the projector. In browsers with view transitions, the picture travels from one view to the other.',
    kind: 'Grid view',
    year: 2026,
    stack: ['CSS Grid', 'the View Transition API', REACT],
    image: mountainLake,
    imageSmall: mountainLakeSmall,
    alt: 'Rocky mountains reflected in a still green lake, framed by pine trees.',
    accent: '#6cc5b9',
    credit: 'Photo by Eberhard Grossgasteiger',
    links: [
      SOURCE,
      {
        label: 'About the API',
        href: 'https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API',
      },
    ],
  },
  {
    id: 'setup',
    title: 'Setup',
    summary:
      'List your projects in one data file and both views show them. The carousel is one React component that takes the list, the slide to start on and the timer settings.',
    kind: 'Data file and component',
    year: 2026,
    stack: [REACT, 'Vite 8', 'plain CSS'],
    image: pinkPeaks,
    imageSmall: pinkPeaksSmall,
    alt: 'Snowy peaks catching pink light above a dark blue valley, under a dusky sky.',
    accent: '#ff9284',
    credit: 'Photo by Joyston Judah',
    links: [SOURCE],
  },
]

const listFormat = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' })

/** "Grid view, 2026. Built with CSS Grid, the View Transition API, and React 19." */
export function describeProject(project) {
  const built = project.stack?.length ? ` Built with ${listFormat.format(project.stack)}.` : ''
  return `${project.kind}, ${project.year}.${built}`
}
