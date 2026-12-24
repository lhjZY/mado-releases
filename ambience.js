// The light, as in the app: by day the shadow of leaves over the page, by
// night the moon and the stars. Both are the Sunny and the Moonlight of the
// author's theme-switch.pages.dev, on the wall behind all that is there.
;(() => {
  const html = document.documentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const room = document.querySelector('.room')
  const isNight = () => html.dataset.theme === 'dark'
  function add(parent, className, markup) {
    const el = document.createElement('div')
    el.className = className
    el.setAttribute('aria-hidden', 'true')
    el.innerHTML = markup
    parent.append(el)
    return el
  }

  // Registered colors change by degrees, and all of the palette at once. In
  // Safari this script can run before the style sheet that names them is there.
  addEventListener('load', () => {
    if (!window.CSS?.registerProperty) return
    const palette = getComputedStyle(html).getPropertyValue('--palette').split(',')
    palette.forEach((name) =>
      CSS.registerProperty({
        name: name.trim(),
        syntax: '<color>',
        inherits: true,
        initialValue: 'transparent',
      }),
    )
  })

  // The film of the leaves' shadow. A night's visitor does not load it.
  const leaves = add(
    room ?? document.body,
    'leaves',
    `<video src="./assets/leaves.mp4" muted loop playsinline disablepictureinpicture
      disableremoteplayback tabindex="-1" preload="${isNight() ? 'none' : 'auto'}"></video>`,
  )
  const film = leaves.firstElementChild
  function followTheme() {
    leaves.classList.toggle('shown', !isNight() && film.readyState > 1)
    if (isNight() || still.matches) film.pause()
    else film.play().catch(() => {})
  }
  film.onloadeddata = followTheme
  new MutationObserver(followTheme).observe(html, { attributeFilter: ['data-theme'] })
  followTheme()

  const tints = [
    'rgb(200 210 230)',
    'rgb(220 215 200)',
    'rgb(170 195 240)',
    'rgb(240 225 180)',
    'rgb(230 195 175)',
  ]
  const stops = (...all) =>
    all
      .map(([at, color, alpha]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${alpha}"/>`)
      .join('')
  const round = (id, r, attributes, ...all) =>
    `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r}" ${attributes}>${stops(...all)}</radialGradient>`
  const glow = [
    [0.333, 0.139],
    [0.378, 0.092],
    [0.422, 0.056],
    [0.467, 0.033],
    [0.533, 0.017],
    [0.667, 0.008],
    [0.8, 0.003],
    [1, 0],
  ]
  const defs = `<defs>
      ${round('moon-halo', 679, '', [0.25, 'rgb(180 200 230)', 0.08], [0.5, 'rgb(160 185 225)', 0.03], [0.7, 'rgb(160 185 225)', 0])}
      ${round('moon-glow', 720, '', ...glow.map(([at, alpha]) => [at, 'rgb(192 209 233)', alpha]))}
      ${round('moon-face', 240, 'fx="-67.2" fy="-76.8" fr="4.8"', [0, '#e2ddd2', 1], [0.3, '#d5d0c5', 1], [0.65, '#c0bbb0', 1], [1, '#aaa59a', 1])}
      ${round('moon-sea', 1, '', [0, 'rgb(75 72 65)', 1], [0.5, 'rgb(80 77 70)', 0.4], [1, '#000', 0])}
      ${round('moon-crater', 1, 'fx=".12" fy=".12" fr=".2"', [0, 'rgb(50 45 40)', 0.1], [0.8, 'rgb(50 45 40)', 0.05], [1, '#000', 0])}
      ${round('moon-earthshine', 120, 'gradientTransform="translate(156)"', [0, 'rgb(100 130 180)', 0.03], [1, '#000', 0])}
      ${round('moon-limb', 240, '', [0.65, '#000', 0], [0.9475, 'rgb(25 22 18)', 0.06], [1, 'rgb(15 12 8)', 0.18])}
      <linearGradient id="moon-shade" gradientUnits="userSpaceOnUse" x1="-120" x2="240">
        ${stops([0.55, '#000', 0], [0.8, 'rgb(12 15 28)', 0.2], [1, 'rgb(5 8 18)', 0.55])}
      </linearGradient>
      ${tints.map((tint, i) => `<radialGradient id="star-${i}">${stops([0, tint, 0.25], [1, '#000', 0])}</radialGradient>`).join('')}
    </defs>`

  // The moon is 240 in radius, lit from the upper left.
  const seas = [
    [-67.2, -96, 96, 62.4, 0, 0.1],
    [-19.2, 19.2, 72, 52.8, 12, 0.08],
    [28.8, -48, 52.8, 72, 17, 0.07],
    [-96, 57.6, 62.4, 48, 6, 0.06],
  ].map(([x, y, rx, ry, turn, depth]) => {
    const r = Math.max(rx, ry)
    return `<ellipse transform="translate(${x} ${y}) rotate(${turn}) scale(${r})" rx="${rx / r}" ry="${ry / r}" fill="url(#moon-sea)" opacity="${depth}"/>`
  })
  const craters = [
    [-86.4, -105.6, 26.4],
    [9.6, -72, 16.8],
    [-48, 28.8, 21.6],
    [48, 38.4, 14.4],
  ].map(
    ([x, y, r]) => `<circle transform="translate(${x} ${y}) scale(${r})" r="1" fill="url(#moon-crater)"/>`,
  )
  const moon = `<circle class="halo" r="679" fill="url(#moon-halo)"/>
    <circle r="720" fill="url(#moon-glow)"/>
    <circle r="240" fill="url(#moon-face)"/>${seas.join('')}${craters.join('')}
    <circle r="240" fill="url(#moon-shade)"/>
    <circle r="240" fill="url(#moon-earthshine)"/>
    <circle r="240" fill="url(#moon-limb)"/>`

  // A star breathes, shimmers a little faster, and now and then flashes.
  const between = (from, to) => from + Math.random() * (to - from)
  function scatter(sky, count) {
    return Array.from({ length: count }, () => {
      const bright = Math.random() < 0.12
      const tint = Math.floor(Math.random() * tints.length)
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      dot.setAttribute('cx', `${100 * Math.random()}%`)
      dot.setAttribute('cy', `${60 * Math.random()}%`)
      const glow = bright && dot.cloneNode()
      if (glow) {
        glow.setAttribute('fill', `url(#star-${tint})`)
        sky.append(glow)
      }
      dot.setAttribute('fill', tints[tint])
      sky.append(dot)
      return {
        dot,
        glow,
        size: bright ? between(1.2, 2.4) : between(0.4, 1.2),
        light: bright ? between(0.5, 0.8) : between(0.15, 0.4),
        flicker: bright ? between(0.15, 0.35) : between(0.08, 0.2),
        phase: between(0, 2 * Math.PI),
        speed: between(0.3, 1.1),
        flashPhase: between(0, 2 * Math.PI),
        flashSpeed: between(0.05, 0.15),
      }
    })
  }
  function twinkle({ dot, glow, size, light, flicker, phase, speed, flashPhase, flashSpeed }, t) {
    const breath = Math.sin(phase + t * speed) + 0.3 * Math.sin(phase * 3.7 + t * speed * 2.3)
    const flash = 0.4 * Math.max(0, Math.sin(flashPhase + t * flashSpeed)) ** 12
    const alpha = Math.min(1, Math.max(0.02, light + breath * flicker + flash))
    const r = size * (1 + flash / 2)
    dot.setAttribute('r', r.toFixed(2))
    dot.setAttribute('opacity', alpha.toFixed(3))
    if (!glow) return
    glow.setAttribute('r', (r * 3.5).toFixed(2))
    glow.setAttribute('opacity', alpha > 0.4 ? alpha.toFixed(3) : 0)
  }

  // The night is on the page's wall, and on that of the room visitors can try.
  // On a page with a head the moon goes under it, clear of the links there.
  function sky(wall, moonAt, isDark, markup = '') {
    const light = add(wall, 'moonlight', `<svg width="100%" height="100%">${markup}<g></g></svg>`)
    const disc = add(moonAt, 'moon', `<svg viewBox="-240 -240 480 480">${moon}</svg>`)
    return { isDark, stars: scatter(light.querySelector('g'), 150), halo: disc.querySelector('.halo') }
  }
  const mood = document.querySelector('.mood')
  const skies = [sky(room ?? document.body, room ?? document.querySelector('.subhead'), isNight, defs)]
  if (mood) skies.push(sky(mood, mood, () => mood.classList.contains('night')))

  // Fifteen times a second, and after the first time only where it is night.
  function beat(ms = 0) {
    const t = ms / 1000
    const breath = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 14)
    skies.forEach(({ isDark, stars, halo }) => {
      if (ms && !isDark()) return
      stars.forEach((star) => twinkle(star, t))
      halo.setAttribute('opacity', (0.8 + 0.2 * breath).toFixed(3))
      halo.setAttribute('transform', `scale(${(1 + 0.06 * breath).toFixed(4)})`)
    })
    if (!still.matches) setTimeout(() => requestAnimationFrame(beat), 1000 / 15)
  }
  beat()
})()
