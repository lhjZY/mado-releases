;(() => {
  const $ = (selector) => document.querySelector(selector)
  const all = (selector) => [...document.querySelectorAll(selector)]
  const scene = $('.scene')
  const html = document.documentElement
  const storage = {
    get(key, fallback) {
      try {
        return localStorage.getItem('mado:' + key) ?? fallback
      } catch {
        return fallback
      }
    },
    set(key, value) {
      try {
        localStorage.setItem('mado:' + key, value)
        return true
      } catch {
        return false
      }
    },
  }
  function setTheme(dark) {
    html.dataset.theme = dark ? 'dark' : 'light'
    $('meta[name="theme-color"]').content = dark ? '#080808' : '#e6e5e1'
    all('[data-theme-button]').forEach((b) => {
      b.setAttribute('aria-label', dark ? '切换到白天' : '切换到夜晚')
      b.querySelector('use')?.setAttribute('href', dark ? '#sun' : '#moon')
    })
  }
  setTheme(storage.get('theme', 'light') === 'dark')
  all('[data-theme-button]').forEach(
    (b) =>
      (b.onclick = () => {
        setTheme(html.dataset.theme !== 'dark')
        storage.set('theme', html.dataset.theme)
      }),
  )
  // Restore the chosen theme when the browser brings a page back from its history.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) setTheme(storage.get('theme', html.dataset.theme) === 'dark')
  })
  // The drawer holds the installer for the visitor's own system.
  const pull = $('.pull')
  if (pull && /Windows/.test(navigator.userAgent)) {
    pull.href = pull.dataset.windows
    pull.title = '下载 Windows 版，适用于 Windows 10 及以上版本'
    pull.setAttribute('aria-label', '下载 Mado，适用于 Windows 10 及以上版本')
  }
  if (scene) {
    $('.lamp').onclick = (e) => {
      const off = scene.classList.toggle('off')
      e.currentTarget.setAttribute('aria-label', off ? '开灯' : '关灯')
      e.currentTarget.setAttribute('aria-pressed', String(!off))
    }
  }
  if (!$('#draft')) return

  // The demo uses its own three drafts. It never talks to the desktop database.
  const samples = [
    ['随笔', '窗外有风，\n山色很轻，\n一切都慢了下来。\n于是，想写下这一刻。'],
    ['旅行', '## 旅行计划\n\n- 坐早班车去海边\n- 沿着灯塔走到渔港\n- 寄一张明信片给自己'],
    ['阅读', '## 读书摘记\n\n> 行到水穷处，坐看云起时。\n\n王维《终南别业》'],
  ]
  const notes = samples.map(([group, initial], i) => {
    const key = 'draft:' + i
    const value = storage.get(key, null)
    return { key, group, text: value ?? initial, status: value === null ? '试写区' : '已保存到此浏览器' }
  })
  const draft = $('#draft')
  const rendered = $('#rendered')
  const reader = $('.reader')
  const solo = $('#solo')
  const preview = $('#preview')
  const focus = $('#focus')
  const query = $('#query')
  let group = ''
  let current = 0

  function titleOf(note) {
    return (
      note.text
        .trim()
        .split('\n', 1)[0]
        .replace(/^[#*>_\s-]+|[。，！,：\s*_]+$/g, '')
        .slice(0, 60) || '未命名'
    )
  }

  const searchable = (text) => text.normalize('NFKC').toLowerCase()
  function listNotes() {
    const entries = $('#entries')
    const term = searchable(query.value.trim())
    entries.replaceChildren()
    notes.forEach((note, i) => {
      const title = titleOf(note)
      if (group && group !== note.group) return
      if (term && !searchable(note.text + ' ' + title).includes(term)) return
      const button = document.createElement('button')
      button.className = 'entry'
      button.innerHTML =
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#file"/></svg><span></span><span class="meta"></span>'
      button.querySelector('span').textContent = title
      button.querySelector('.meta').textContent = note.group
      button.onclick = () => openNote(i)
      entries.append(button)
    })
    $('#no-matches').hidden = entries.childElementCount !== 0
  }
  function filterBy(name) {
    group = name
    all('[data-group]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.group === group)))
    all('[data-spine]').forEach((g) => g.classList.toggle('lifted', !!name && g.dataset.spine === name))
    listNotes()
  }
  all('[data-group]').forEach((b) => (b.onclick = () => filterBy(b.dataset.group)))
  all('[data-shelf]').forEach(
    (b) =>
      (b.onclick = () => {
        query.value = ''
        const name = b.dataset.shelf
        filterBy(name === group ? '' : name)
        $('.finder').scrollIntoView({ block: 'nearest' })
      }),
  )
  query.oninput = listNotes
  $('#clear').onclick = () => {
    query.value = ''
    filterBy('')
    query.focus()
  }

  function status() {
    $('#length').textContent = [...draft.value.replace(/\s/g, '')].length + ' 字'
    $('#saved').textContent = notes[current].status
  }
  function save() {
    const note = notes[current]
    note.text = draft.value
    note.status = storage.set(note.key, note.text) ? '已保存到此浏览器' : '仅在本页保留'
    status()
    listNotes()
  }
  draft.addEventListener('input', save)
  function focusPage() {
    const el = rendered.hidden ? draft : rendered
    el.focus({ preventScroll: true })
  }
  function setPreview(enabled) {
    // Do not embed external media or accept HTML from a pasted document.
    if (enabled) {
      if (window.marked && window.DOMPurify?.isSupported) {
        const renderer = new marked.Renderer()
        renderer.html = ({ text }) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
        renderer.image = ({ text }) => renderer.html({ text })
        const output = marked.parse(draft.value, { breaks: true, renderer })
        rendered.innerHTML = DOMPurify.sanitize(output, {
          ALLOWED_TAGS: [
            'p',
            'br',
            'em',
            'strong',
            'del',
            'blockquote',
            'code',
            'pre',
            'ol',
            'ul',
            'li',
            'h1',
            'h2',
            'h3',
            'h4',
            'h5',
            'h6',
            'table',
            'thead',
            'tbody',
            'tr',
            'th',
            'td',
            'hr',
          ],
          ALLOWED_ATTR: [],
          ALLOW_ARIA_ATTR: false,
          ALLOW_DATA_ATTR: false,
        })
      } else rendered.textContent = draft.value
      if (!rendered.textContent.trim()) rendered.textContent = '还没有写下文字。'
      rendered.scrollTop = 0
    }
    rendered.hidden = !enabled
    draft.hidden = enabled
    preview.textContent = enabled ? '编辑' : '预览'
    preview.setAttribute('aria-pressed', String(enabled))
    all('[data-format]').forEach((b) => (b.disabled = enabled))
  }
  preview.onclick = () => {
    setPreview(rendered.hidden)
    focusPage()
  }
  function openNote(i, scroll = true) {
    current = i
    setPreview(false)
    draft.value = notes[i].text
    draft.setSelectionRange(draft.value.length, draft.value.length)
    draft.scrollTop = 0
    status()
    if (scroll) {
      reader.scrollIntoView({ block: 'center' })
      focusPage()
    }
  }
  listNotes()
  openNote(0, false)

  function wrapSelection(mark) {
    const { selectionStart: start, selectionEnd: end, value } = draft
    const width = mark.length
    const unwrap =
      start >= width && value.slice(start - width, start) === mark && value.slice(end, end + width) === mark
    const offset = unwrap ? -width : width
    const insert = unwrap ? '' : mark
    draft.setRangeText(
      insert + value.slice(start, end) + insert,
      unwrap ? start - width : start,
      unwrap ? end + width : end,
    )
    draft.setSelectionRange(start + offset, end + offset)
    focusPage()
    save()
  }
  all('[data-format]').forEach((b) => (b.onclick = () => wrapSelection(b.dataset.format)))
  draft.addEventListener('keydown', (event) => {
    if (event.isComposing || event.altKey || !(event.ctrlKey || event.metaKey)) return
    const key = event.key.toLowerCase()
    if (!['s', 'i', 'b'].includes(key)) return
    event.preventDefault()
    if (key === 's') save()
    else wrapSelection(key === 'b' ? '**' : '*')
  })

  function moveEditor(isSolo) {
    const start = draft.selectionStart,
      end = draft.selectionEnd
    const scroll = draft.scrollTop
    const container = isSolo ? solo : $('.pad')
    container.append(reader)
    focus.querySelector('span').textContent = isSolo ? '退出专注' : '专注模式'
    focus
      .querySelector('path')
      .setAttribute(
        'd',
        isSolo ? 'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6' : 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
      )
    if (isSolo) solo.showModal()
    focusPage()
    draft.setSelectionRange(start, end)
    draft.scrollTop = scroll
  }
  focus.onclick = () => (solo.open ? solo.close() : moveEditor(true))
  solo.addEventListener('close', () => moveEditor(false))

  // Let visitors try a different time of day without changing their page preference.
  const mood = $('.mood')
  all('[data-room]').forEach(
    (b) =>
      (b.onclick = () => {
        const night = b.dataset.room === 'dusk'
        mood.classList.toggle('night', night)
        mood.classList.toggle('dusk', night)
        mood.classList.toggle('dawn', !night)
        all('[data-room]').forEach((item) => item.setAttribute('aria-pressed', String(item === b)))
      }),
  )
  // The film shows the browser's own controls once it has been started.
  const demo = $('#demo')
  const play = $('#play')
  play.onclick = async () => {
    $('#demo-error').hidden = true
    play.hidden = true
    demo.controls = true
    demo.focus({ preventScroll: true })
    try {
      await demo.play()
    } catch (error) {
      if (error.name === 'AbortError') return
      demo.controls = false
      play.hidden = false
      $('#demo-error').hidden = false
    }
  }
  demo.onplay = () => $('#forest').pause()
  demo.onended = () => {
    // Back to its poster, to be started anew.
    if (document.fullscreenElement === demo) document.exitFullscreen()
    demo.controls = false
    demo.load()
    play.hidden = false
  }

  const audio = $('#forest')
  const sound = $('#sound')
  const volume = $('#volume')
  function nowPlaying(playing) {
    sound.setAttribute('aria-pressed', String(playing))
    sound.setAttribute('aria-label', playing ? '暂停林间声' : '播放林间声')
    sound.querySelector('.play path').setAttribute('d', playing ? 'M8 5v14m8-14v14' : 'M7 4v16l12-8Z')
  }
  sound.onclick = async () => {
    if (!audio.paused) {
      audio.pause()
      return
    }
    $('#sound-error').hidden = true
    if (!Number(volume.value)) {
      volume.value = '60'
      adjustVolume()
    }
    try {
      demo.pause()
      await audio.play()
    } catch (error) {
      if (error.name !== 'AbortError') $('#sound-error').hidden = false
      nowPlaying(false)
    }
  }
  function adjustVolume() {
    audio.volume = Number(volume.value) / 100
    if (!audio.volume) audio.pause()
  }
  volume.oninput = adjustVolume
  adjustVolume()
  audio.onplaying = () => nowPlaying(true)
  audio.onpause = () => nowPlaying(false)
  audio.onerror = () => {
    nowPlaying(false)
    $('#sound-error').hidden = false
  }
  window.addEventListener('pagehide', () => audio.pause())
})()
