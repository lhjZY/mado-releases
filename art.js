// The two rooms share a 940 by 690 drawing. Each has its own gradient and hatch ids.
;(() => {
  const series = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')
  const defs = (id) => `<defs>
    <pattern id="${id}-hatch" width="5" height="13" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)">
      <path d="M1 0v13" stroke-width=".85" stroke="var(--ink)"/>
    </pattern>
    <radialGradient id="${id}-warm">
      <stop stop-color="var(--accent)" stop-opacity=".57"/>
      <stop offset=".55" stop-color="var(--bulb)" stop-opacity=".32"/>
      <stop offset="1" stop-color="var(--bulb)" stop-opacity="0"/>
    </radialGradient>
  </defs>`
  const foot = `<g stroke-width="2.65">
    <path class="sheet" d="M0 0l1 7l7 6q-12 16 2 26l2 17q1 7 -2 10l2 12h20l2 -11l-3 -5l3 -22q12 -12 0 -26l8 -7l.7 -7Z"/>
    <path class="fine" d="M2 7q20 2 39 0M8 13q13 2 26 1M10 39q14 3 24 0M12 58q9 3 19 0m-20 7q10 2 22 0M29 18l6 1m-7 4l10 2m-12 3l10 2m-6 4l5 1m-10 9l6 2m-7 4l7 2m-4 3l4 .5m-6 15l-2 5m6 -6l-2 5"/>
  </g>`
  const backFoot =
    '<path class="sheet thin" d="M0 0l2 12l4 4l2 40h10l2 -40l3 -5l1 -11zM6 14l12 1m-3 6l4 .8m-6 6l6 1m-6 14l5 1m-5 4l4 1M8 4l-2 5m7 -5l-3 5m7 -5l-3 6"/>'
  // Local (0, 0) is the nib, so tilting the pen doesn't move the point of contact.
  const pen = `<path class="black thin" d="M0 0l11 -3h60q3 3 0 5l-60 1Z"/>
    <path class="fine" d="M10 5h47l7 -4"/><path stroke="var(--sheet)" class="fine" d="M11 -3v6m51 -6v6"/>`
  const writing = `<g id="signature" fill="var(--ink)" stroke-width=".28">
      <path/><path/>
    </g>
    <path id="pen-shadow" d="M0 0L12 -3H71Q74 0 71 3H12Z" fill="var(--ink)" stroke="none" opacity="0"/>
    <g id="pen" transform="translate(550 497) rotate(-20)">${pen}</g>`

  function desk(id) {
    return `<g transform="translate(242 592)">${backFoot}</g>
    <g transform="translate(765 592)">${backFoot}</g>
    <g transform="translate(150 594)">${foot}</g>
    <g transform="translate(845 594)">${foot}</g>
    <path d="M192 664h54l-6 8h-51zM836 665h23v8h-27zM878 665h38v8h-38z" fill="url(#${id}-hatch)" stroke="none"/>
    <path class="paper" d="M145 514q349 -2 744 0l-.7 79q-344 2 -743 .2Z"/>
    <path d="M151 518h733v9q-322 -2 -733 0Z" fill="url(#${id}-hatch)" stroke="none"/>
    <path class="sheet thin" d="M167 534l143 -.7l.7 44H167zM723 534h145v44l-145 -.4Z"/>
    <path d="M330 522l.4 66M702 522v66M145 588q350 1 744 -.3" class="thin"/>
    <g class="black"><circle cx="239" cy="556" r="2.6"/><circle cx="796" cy="556" r="2.6"/></g>
    <path class="sheet bold" d="M123 508l71 -63q393 -1 657 -.5l59 64l-1 10q-463 -1 -785 .3Z"/>
    <path d="M124 508q360 2 786 .5M128 514q368 -1 775 0" class="thin"/>
    <path class="fine" d="M193 456l79 1m65 0l62 -.5m-215 35q71 -2 143 .2m377 -1l89 .3m34 5l47 -1"/>
    <path class="sheet thin" d="M420 452l159 -.5l19 52l-194 -.2Z"/>`
  }
  function lamp(id) {
    return `<g class="glow" stroke="none">
      <ellipse cx="514" cy="478" rx="176" ry="40" fill="url(#${id}-warm)"/>
      <ellipse cx="604" cy="383" rx="62" ry="106" transform="rotate(32 604 383)" fill="url(#${id}-warm)"/>
    </g>
    <g stroke-width="2.6">
      <path class="sheet" d="M673 470q0 12 31 12t31 -12v-3h-62Z"/>
      <ellipse cx="704" cy="468" rx="31" ry="8.6" class="sheet"/>
      <path d="M682 482l43 3l22 -10l-9 -2l-12 7Z" fill="url(#${id}-hatch)" stroke="none"/>
      <path stroke-width="8.5" d="M708 466C747 302 696 279 644 301"/>
      <path stroke="var(--sheet)" stroke-width="4.1" d="M708 466C747 302 696 279 644 301"/>
      <path class="black" d="M638 304l4 -9l8 3l-4 10Z"/>
      <path class="sheet" d="M602 337Q612 293 643 304Q669 312 653 357Z"/>
      <path class="fine" d="M654 325q1 10 -3 18m-2 -11l-2 7"/>
      <ellipse class="bulb" cx="627.5" cy="347" rx="27.4" ry="5.2" transform="rotate(21 627.5 347)"/>
    </g>`
  }
  const calendar = `<g stroke-width="2.2">
    <path d="M766 480l94 -2l-6 10h-89Z" fill="url(#home-hatch)" stroke="none"/>
    <path class="sheet" d="M761 391h79l10 90l-8 -5l-1 8h-80Z"/>
    <path class="sheet" d="M760 388l80 -.5l-3 92l-78 -.6Z"/>
    <path class="fine" d="M767 474l65 1m-72 -61l78 1"/>
    <path class="bold" d="M780 394q-5 -23 4 -10l1 5m30 5q-5 -21 4 -11l2 6"/>
    <g fill="var(--ink)" stroke="none" text-anchor="middle" font-family="var(--song)">
     <text x="800" y="409" font-size="15" data-date="month"></text>
     <text x="800" y="445" font-size="32" data-date="day"></text>
     <text x="800" y="466" font-size="15" data-date="week"></text>
    </g>
  </g>`
  const basket = `<g class="basket">
    <defs><pattern id="weave" patternUnits="userSpaceOnUse" width="19" height="35"><path d="M0 0l19 35m0 -35L0 35" class="fine"/></pattern></defs>
    <path d="M18 669l113 4l-8 7H16Z" fill="url(#home-hatch)" stroke="none"/>
    <path class="paper" d="M5 575q51 -20 103 0l-16 95q-36 10 -71 0Z"/>
    <path d="M6 575q46 -19 101 0q-45 16 -101 0Z" fill="url(#home-hatch)" class="thin"/>
    <path d="M6 582q49 14 101 0l-15 83q-30 10 -72 -1Z" fill="url(#weave)" class="thin"/>
    <path class="fine" d="M12 608q47 14 90 0M17 640q44 13 79 .5"/>
  </g>`

  const study = document.querySelector('#study')
  if (study) {
    study.innerHTML = defs('home') + desk('home') + lamp('home') + calendar + basket + writing
  }
  const evening = document.querySelector('#evening')
  if (evening) {
    const notes = `<path class="fine" d="M435 461h58m-61 9h77m-78 8h56m-59 10h37"/>
      <g transform="rotate(-20 572 482) translate(535 479)">${pen}</g>`
    evening.innerHTML = defs('evening') + desk('evening') + notes + lamp('evening')
  }
  if (study) {
    function today() {
      const d = new Date()
      document.querySelector('[data-date=month]').textContent = d.getMonth() + 1 + '月'
      document.querySelector('[data-date=day]').textContent = d.getDate()
      document.querySelector('[data-date=week]').textContent = '星期' + '日一二三四五六'[d.getDay()]
    }
    today()
    document.addEventListener('visibilitychange', today)
    setInterval(today, 60000)
  }
  if (!document.querySelector('#shelf')) return

  // Each labelled spine has a matching, keyboard-accessible hit area in features.html.
  function book(x, w, h, tone, name = '', angle = 0) {
    return `<g transform="translate(${x} 284) rotate(${angle})"><g class="spine" data-spine="${name}">
      <path stroke-width="2" fill="var(--book${tone})" d="M0 0L.5 -${h - 3}q1 -3 3 -3h${w - 7}q3 0 3 3L${w} 0Z"/>
      <path class="fine" d="M4 -2v-${h - 6}M0 -${h - 14}h${w}M0 -17h${w}m0 4H0"/>
      ${
        name
          ? `<text x="${w / 2 + 1}" y="-${h - 46}" text-anchor="middle" stroke="none" font-family="var(--song)" font-size="18" fill="var(--ink)">${name[0]}<tspan x="${w / 2 + 1}" dy="26">${name[1]}</tspan></text>`
          : `<path class="thin" d="M5 -${h - 28}h${w - 10}m0 4h-${w - 10}"/>`
      }
    </g></g>`
  }
  const shadowFill =
    '<defs><pattern id="shelf-hatch" width="4" height="9" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)"><path d="M0 0v9" stroke-width="1.4" stroke="var(--ink)"/></pattern></defs>'
  document.querySelector('#shelf').innerHTML = `${shadowFill}
  <g stroke-width="2.3">
    <path fill="url(#shelf-hatch)" stroke="none" d="M36 303h410v7H36z"/>
    <path class="sheet" d="M25 284q219 1 429 0l.5 16q-211 2 -430 .3Z"/>
    <path class="thin" d="M26 295q215 -1 428 .2m-390 -6h44m219 2h75"/>
    <path class="paper" d="M63 301v28h8l33 -28ZM375 301l33 28h9v-28Z"/>
    <path class="fine" d="M69 302v23m341 -23v23"/>
    <g transform="translate(82 211)">
      <path d="M-3 10Q0 -84 18 -160M-1 -12Q-10 -68 -41 -91M1 -45Q5 -84 42 -114" class="thin"/>
      <g fill="var(--book3)" stroke-width="1.65">
        <path d="M16 -152q-13 -29 22 -39q4 29 -22 39ZM11 -123q-38 -5 -35 -44q34 12 35 44Z"/>
        <path d="M7 -98q16 -48 58 -41q-15 31 -58 41ZM-23 -69q-40 0 -44 -43q40 11 44 43Z"/>
        <path d="M12 -86q21 -31 62 -8q-23 24 -62 8ZM-8 -40q-40 -28 -61 -1q31 8 61 1Z"/>
        <path d="M0 -25q9 -49 55 -34q-16 25 -55 34Z"/>
      </g>
      <path class="fine" d="M11 -123l-24 -30M-24 -69l-28 -27M7 -98l41 -34M16 -152l15 -29M12 -86l49 -7M0 -25l43 -31M-8 -40l-44 -5"/>
      <path class="sheet" d="M-37 7q34 -9 74 0L25 71q-25 4 -51 0Z"/>
      <path fill="var(--book2)" d="M-39 4q38 -5 78 0l-1 14q-38 -4 -76 0Z"/>
      <path class="fine" d="M-30 21l11 49M-30 27l4 -5m-3 12l5 -6m-4 13l6 -6m-5 14l6 -8m-5 14l7 -7"/>
    </g>
    ${book(148, 19, 139, 4)}${book(167, 40, 168, 1, '随笔')}${book(207, 16, 145, 3)}
    ${book(223, 40, 149, 2, '旅行')}${book(263, 14, 153, 4)}${book(277, 40, 175, 3, '阅读')}
    ${book(319, 18, 134, 1)}
    <g stroke-width="1.8">
      <path fill="var(--book2)" d="M341 282v-18h97q9 10 0 18Z"/>
      <path class="sheet" d="M341 267h93v12h-93"/><path class="fine" d="M342 273h71m-57 3h76"/>
      <path fill="var(--book4)" d="M351 263q-7 -14 0 -22h80q-3 9 0 22Z"/>
      <path class="sheet" d="M431 245h-76v14h75"/><path class="fine" d="M430 251h-58m50 4h-66"/>
      <path fill="var(--book3)" d="M344 240v-16h88q8 8 0 16Z"/>
      <path class="sheet" d="M344 227h84v10h-84"/><path class="fine" d="M345 232h59"/>
    </g>
    <g transform="translate(390 181)">
      <path class="sheet" d="M-5 -47h10v8H-5Zm-34 13q7 -14 20 -9l-20 23q-6 -6 0 -14Zm78 0q-7 -14 -20 -9l20 23q6 -6 0 -14ZM-19 25l-10 18h5l14 -16m29 -2l10 18h-5L10 27"/>
      <circle r="36" class="sheet"/><circle r="30" class="thin"/>
      ${series(12, (i) => `<path class="thin" transform="rotate(${i * 30})" d="M0 -28v${i % 3 ? 3 : 5}"/>`)}
      <path d="M-12 -10 0 0l14 -15"/><circle class="black" r="2"/>
    </g>
  </g>`
  // A stitched binding, loose bookmark and a fountain pen.
  const page = `<path class="sheet" d="M0 0Q-64 -25 -175 -9l-43 152q118 -18 218 8Z"/>
    <path class="fine" d="M-162 -4l-39 140M-162 0Q-61 -12 -7 6"/>
    ${series(9, (i) => `<path class="fine" d="M-${41 + (i % 3) * 10} ${29 + i * 12}q-47 -12 -${93 + i * 3} -5"/>`)}
  `
  document.querySelector('#journal').innerHTML = `
    <g transform="translate(250 65) rotate(-4)" stroke-width="2.4">
      <path class="black" d="M-182 3Q-79 -15 0 11Q79 -15 182 3L230 162Q97 150 18 171q-18 10 -36 0Q-129 149 -230 162Z"/>
      <path class="sheet" d="M-177 0L-224 157Q-108 138 -16 164Q0 175 16 164Q106 138 224 157L177 0Z"/>
      <path class="thin" d="M-221 151Q-130 136 -4 160M221 151Q130 136 4 160"/>
      ${page}<g transform="scale(-1 1)">${page}</g>
      <path fill="var(--book1)" stroke-width="1.65" d="M14 -4l17 -4l8 202l-10 -8l-8 10Z"/>
      <g transform="translate(61 146) rotate(-48)" stroke-width="1.8">
       <path class="sheet" d="M0 0l20 -7h150q12 6 0 14H20Z"/>
       <path class="black" d="M20 -7h97V7H20ZM1 0l7 -3v6Z"/>
       <path class="thin" d="M121 -8v16m5 -11h40v2m-13 -6h17"/>
       <path class="fine" stroke="var(--sheet)" d="M25 -4h91M107 -6V6m4 -12V6"/>
      </g>
    </g>`
})()
