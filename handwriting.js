// The desk, nib and ink share SVG coordinates, even while the viewport changes size.
;(() => {
  const pen = document.querySelector('#pen')
  if (!pen) return
  const shadow = document.querySelector('#pen-shadow')
  const [name, underline] = document.querySelectorAll('#signature path')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const rest = { x: 550, y: 497, angle: -20 }
  const mix = (a, b, t) => a + (b - a) * t
  const ease = (t) => t * t * (3 - 2 * t)
  const cubic = (a, b, c, d, t) =>
    (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d

  // [milliseconds, two Bézier control points, endpoint, nib width].
  // Project each sample onto the paper once. A ribbon gives the downstrokes
  // weight without revealing future ink where the pen crosses its own trail.
  function stroke(element, start, curves) {
    let [x, y, width] = start
    const points = []
    let duration = 0
    for (const [ms, ax, ay, bx, by, endX, endY, endWidth] of curves) {
      const steps = Math.max(10, Math.ceil(ms / 4))
      for (let i = points.length ? 1 : 0; i <= steps; i++) {
        const t = i / steps
        points.push({
          time: duration + ms * t,
          x: 415 + 0.142 * cubic(x, ax, bx, endX, t),
          y: 454.5 + 0.13 * cubic(y, ay, by, endY, t),
          radius: 0.069 * mix(width, endWidth, ease(t)),
        })
      }
      duration += ms
      x = endX
      y = endY
      width = endWidth
    }

    const left = [],
      right = []
    const pair = (x, y) => x.toFixed(2) + ',' + y.toFixed(2)
    points.forEach(({ x, y, radius }, i) => {
      const a = points[Math.max(0, i - 1)]
      const b = points[Math.min(points.length - 1, i + 1)]
      const dx = b.x - a.x,
        dy = b.y - a.y
      const k = radius / Math.hypot(dx, dy)
      left.push(pair(x - dy * k, y + dx * k))
      right.push(pair(x + dy * k, y - dx * k))
    })
    right.reverse()
    let cursor = -1
    function draw(elapsed) {
      if (elapsed < 0) return
      const previous = cursor
      while (cursor < points.length - 1 && points[cursor + 1].time <= elapsed) cursor++
      const p = points[cursor]
      if (previous === cursor) return p
      element.setAttribute(
        'd',
        'M' + left.slice(0, cursor + 1).join(' ') + ' ' + right.slice(-cursor - 1).join(' ') + 'Z',
      )
      return p
    }
    return { draw, first: points[0], last: points.at(-1), duration }
  }

  const word = stroke(
    name,
    [75, 258, 2],
    [
      // M
      [100, 79, 293, 121, 285, 157, 251, 29],
      [135, 200, 211, 218, 139, 265, 88, 41],
      [104, 292, 58, 321, 44, 342, 47, 24],
      [92, 369, 49, 367, 89, 354, 132, 32],
      [85, 344, 165, 333, 191, 326, 215, 11],
      [15, 324, 221, 328, 216, 332, 210, 11],
      [134, 364, 161, 428, 56, 477, 60, 20],
      [73, 505, 61, 506, 81, 496, 109, 41],
      [98, 484, 143, 461, 188, 468, 214, 34],
      [63, 471, 227, 480, 235, 495, 229, 22],
      // a
      [102, 530, 215, 535, 164, 586, 150, 10],
      [56, 605, 144, 618, 149, 622, 165, 11],
      [58, 619, 148, 605, 144, 586, 150, 13],
      [87, 559, 159, 535, 194, 537, 216, 32],
      [60, 540, 251, 582, 226, 605, 191, 10],
      [48, 614, 177, 628, 158, 634, 155, 16],
      [14, 638, 153, 636, 158, 633, 164, 17],
      [62, 624, 181, 608, 218, 625, 227, 27],
      [65, 642, 236, 665, 214, 680, 190, 9],
      // d
      [80, 706, 147, 747, 132, 762, 164, 11],
      [56, 754, 145, 741, 144, 721, 153, 13],
      [92, 694, 165, 679, 204, 685, 219, 30],
      [80, 697, 249, 749, 222, 774, 179, 11],
      [132, 807, 132, 861, 65, 850, 47, 13],
      [60, 840, 26, 813, 45, 795, 79, 24],
      [107, 774, 120, 759, 174, 770, 209, 29],
      [82, 779, 239, 809, 235, 831, 193, 9],
      // o and its exit loop
      [80, 849, 158, 871, 144, 896, 149, 10],
      [87, 862, 146, 834, 192, 841, 220, 30],
      [77, 847, 245, 884, 243, 905, 218, 16],
      [84, 929, 190, 927, 150, 900, 149, 13],
      [65, 886, 150, 907, 192, 934, 187, 16],
      [65, 949, 185, 963, 179, 973, 168, 1],
    ],
  )
  const flourish = stroke(
    underline,
    [209, 287, 1],
    [
      [117, 253, 251, 334, 232, 408, 247, 12],
      [163, 593, 284, 785, 347, 990, 254, 2],
    ],
  )

  function pose({ x, y }, angle, lift = 0) {
    pen.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`)
    const tilt = Math.min(1, Math.max(0, (-angle - 20) / 34))
    shadow.setAttribute(
      'transform',
      `translate(${x - lift * 2} ${y + 1.6 + lift * 7}) rotate(${angle + 35 * tilt}) scale(${0.98 - tilt * 0.18} 1)`,
    )
    shadow.setAttribute('opacity', (0.125 - tilt * 0.03) * (1 - lift * 0.7))
  }

  // Travel between strokes with the nib off the page.
  function travel(from, to, t, height) {
    const u = ease(t)
    const lift = 4 * u * (1 - u)
    pose(
      { x: mix(from.x, to.x, u), y: mix(from.y, to.y, u) - height * lift },
      mix(from.angle, to.angle, u) - 8 * lift,
      lift,
    )
  }

  const begin = 700
  const end = begin + word.duration
  const sweep = end + 260
  const settle = sweep + flourish.duration
  const slant = (p) => -55 + 3 * Math.sin(p.time / 155) + (p.y - 485) * 0.16
  const entry = { ...word.first, angle: slant(word.first) }
  const exit = { ...word.last, angle: slant(word.last) }
  const accent = -49
  let frame, started
  function finish() {
    cancelAnimationFrame(frame)
    word.draw(word.duration)
    flourish.draw(flourish.duration)
    pose(rest, rest.angle)
    motion.removeEventListener('change', finish)
    window.removeEventListener('pagehide', finish)
  }
  function tick(now) {
    started ??= now
    const t = now - started
    // Resolve both strokes from the clock even if a background tab skipped frames.
    const letter = word.draw(t - begin)
    const line = flourish.draw(t - sweep)
    if (t < begin) {
      travel(rest, entry, Math.max(0, (t - 180) / (begin - 180)), 24)
    } else if (t < end) {
      pose(letter, slant(letter))
    } else if (t < sweep) {
      travel(exit, { ...flourish.first, angle: accent }, (t - end) / (sweep - end), 12)
    } else if (t < settle) {
      const progress = (t - sweep) / flourish.duration
      pose(line, accent + 6 * progress)
    } else if (t < settle + 440) {
      travel({ ...flourish.last, angle: accent + 6 }, rest, (t - settle) / 440, 8)
    } else return finish()
    frame = requestAnimationFrame(tick)
  }
  if (motion.matches) finish()
  else {
    motion.addEventListener('change', finish)
    window.addEventListener('pagehide', finish)
    frame = requestAnimationFrame(tick)
  }
})()
