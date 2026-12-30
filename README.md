# Carousel

A small React app that shows a list of projects in two ways. The projector shows one slide at a time, with the next few waiting beside it as small mounts that open into the full picture. The light table lays every slide out on one page. It began in 2023 as a carousel with a second view of cards, and was rebuilt in 2026 with React 19, Vite 8 and plain CSS.

The five slides in it now are samples. Each one describes a part of the app, and they are meant to be replaced.

## Run it

You need Node. The version is in `.tool-versions` (24.23.0), which asdf and mise can read.

```
npm install
npm run dev
```

| Script | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the site into `dist` |
| `npm run preview` | Serves the built site so you can check it |
| `npm run lint` | Runs ESLint |

## Add your own projects

1. Put your pictures in `src/assets/projects/`.
2. Open `src/data/projects.js`, import the pictures and replace the sample entries.

Both views read that list, in that order.

| Field | Needed | What it is |
|---|---|---|
| `id` | yes | A unique name for the entry |
| `title` | yes | Two or three words, because it is set very large |
| `summary` | yes | One or two sentences |
| `kind` | yes | What the project is, such as "Web app" |
| `year` | yes | A number |
| `stack` | yes | A list of what it was built with |
| `image` | yes | The large picture, about 1920px wide |
| `imageSmall` | no | The same picture, about 800px wide. Without it, the large one is used everywhere |
| `alt` | no | Describes the picture for people who cannot see it |
| `accent` | no | A CSS colour taken from the picture, light enough to show on a dark one |
| `credit` | no | Who made the picture, such as "Photo by Jane Doe" |
| `links` | no | A list of `{ label, href }`. The first is the main one. Links open in a new tab |

The sample pictures are WebP files in landscape, close to 3:2. The projector crops each picture to fill the screen, so keep anything important near the middle.

The app's name, the view names and the button labels are in `src/data/site.js`.

## Components

Both components take entries in the shape above.

`Carousel` (`src/components/Carousel/Carousel.jsx`) fills the height of its parent, so give the parent a height.

| Prop | Default | What it does |
|---|---|---|
| `items` | required | The list of entries |
| `defaultIndex` | `0` | The slide to open first, counting from 0 |
| `onChange` | none | Called with the index of the open slide, once at the start and then on every change |
| `autoplay` | `true` | Whether the timer starts on. It does not start by itself under reduced motion |
| `interval` | `7000` | How long each slide stays open, in milliseconds |
| `label` | `'Slides'` | The carousel's name for screen readers |
| `viewTransitionName` | none | A CSS `view-transition-name` for the picture, so the browser can carry it to another view |

`ProjectGrid` (`src/components/ProjectGrid/ProjectGrid.jsx`) is the light table.

| Prop | Default | What it does |
|---|---|---|
| `items` | required | The list of entries |
| `onOpen` | required | Called with the index of the slide that was pressed |
| `activeIndex` | none | The slide that takes the `viewTransitionName` |
| `viewTransitionName` | none | The same name you gave the carousel |

## Controls

In the projector:

| Input | What it does |
|---|---|
| Left and right arrow keys | Previous and next slide |
| Home and End | First and last slide |
| Swipe left or right, or drag with a mouse | Next or previous slide |
| Press a waiting mount | Opens that slide |

The keys work while keyboard focus is inside the carousel. There are also buttons for previous, next, and starting or pausing the timer.

On the light table, press a slide to open it in the projector. With a mouse, move over a slide's picture to magnify it (not under reduced motion).

The switch at the top right turns the room lights off and on, which is dark and light mode. It follows your system setting until you press it, then remembers your choice.

## URL parameters

| Parameter | What it does |
|---|---|
| `?view=grid` | Opens on the light table |
| `?slide=3` | Opens on the third slide |
| `?timer=off` | Starts with the timer off |

You can combine them, as in `?slide=3&timer=off`.

## Accessibility

- The timer waits while a mouse is over the slide, while something in it has keyboard focus, and while the browser tab is hidden. The pause button stops it.
- With reduced motion turned on, the timer does not start by itself, slides fade instead of moving, and changing view is immediate.
- Slides are announced to screen readers when they change, except while the timer is running.
- The text and links of slides that are not open cannot be reached by keyboard or screen reader.
- The icon buttons have text labels, and each sample picture has a description.

## Photos

The sample photos are from Pexels, and are free to use under the [Pexels licence](https://www.pexels.com/license/).

| File | Photographer | Pexels photo |
|---|---|---|
| `cave-window` | M Venter | 1659437 |
| `starry-ridge` | Eberhard Grossgasteiger | 572897 |
| `sea-cliffs` | Roberto Nickson | 2559941 |
| `mountain-lake` | Eberhard Grossgasteiger | 1062249 |
| `pink-peaks` | Joyston Judah | 933054 |
