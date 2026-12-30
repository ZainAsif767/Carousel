// Interface wording that is not about any one project.
export const site = {
  title: 'Carousel',
  builtBy: {
    lead: 'Built by',
    name: 'Zain',
    href: 'https://syedzainasif.com',
  },
  views: {
    showcase: 'Projector',
    grid: 'Light table',
  },
  viewSwitchLabel: 'View',
  lights: {
    turnOff: 'Turn the room lights off',
    turnOn: 'Turn the room lights on',
  },
  carousel: {
    label: 'Slides',
    previous: 'Previous slide',
    next: 'Next slide',
    pause: 'Pause the timer',
    play: 'Start the timer',
    open: (title, position, count) => `Show ${title}, slide ${position} of ${count}`,
    position: (position, count) => `${position} of ${count}`,
  },
  grid: {
    open: 'Show in projector',
  },
}
