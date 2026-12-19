import { colors, maxPoints, parseAnnotations, serializeAnnotations as serialize } from './settings'
import type { AnnotationPoint, AnnotationEditorOptions } from './settings'

export function createPanel(
  root: ShadowRoot,
  options: AnnotationEditorOptions,
  signal: AbortSignal,
  render: (points: AnnotationPoint[], editing: boolean, initial: number) => void,
  updateLabel: (index: number, point: AnnotationPoint) => void,
) {
  const { storageKey, targets, readOnly, points: initialPoints = [] } = options
  const defaults = parseAnnotations(serialize(initialPoints), targets)
  const parseSettings = (text: string) => parseAnnotations(text, targets)
  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const panel = $('aside')
  const file = $<HTMLInputElement>('#file')
  const title = $<HTMLInputElement>('#title')
  const caption = $<HTMLTextAreaElement>('#caption')
  const selection = $<HTMLSelectElement>('#selection')
  const visible = $<HTMLInputElement>('#visible')
  const sides = root.querySelectorAll<HTMLButtonElement>('.sides button')
  const notice = $('.notice')
  let noticeTimer: ReturnType<typeof setTimeout>
  signal.addEventListener('abort', () => clearTimeout(noticeTimer))
  function notify(message: string) {
    notice.textContent = message
    notice.hidden = false
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => {
      notice.hidden = true
    }, 3500)
  }

  if (!storageKey) $('.storage-note').textContent = 'ブラウザの再読み込みで保存内容はリセットされます。'
  let saved = structuredClone(defaults)
  try {
    const json = storageKey && localStorage.getItem(storageKey)
    if (json) saved = parseSettings(json)
  } catch {
    notify('設定を読み込めなかったため、初期設定で表示しています。')
  }

  let pending: AnnotationPoint[] | null = null
  let points = structuredClone(saved)
  let index = 0
  let mode: 'read' | 'preview' | 'edit' = 'read'
  let picking: 'add' | 'move' | null = null
  const dirty = () => serialize(points) !== serialize(saved)
  const current = () => points[index]

  function setPicking(action: typeof picking) {
    picking = action
    $('.pick-note').hidden = !action
    $('.viewer').classList.toggle('picking', !!action)
    if (action) {
      $('.pick-note span').textContent = action === 'add' ? 'ラベルを置く場所を選択' : '移動先を選択'
      $('.viewer').scrollIntoView({ block: 'nearest' })
    }
  }

  function sync() {
    const point = current()
    if (!point) return
    selection.options[index].text = optionText(point, index)
    for (const button of root.querySelectorAll<HTMLButtonElement>('#colors button')) {
      button.setAttribute('aria-pressed', String(button.value === point.color))
    }
    for (const button of sides) button.setAttribute('aria-pressed', String(button.value === point.side))
    updateLabel(index, point)
  }

  function optionText(point: AnnotationPoint, i: number) {
    return String(i + 1).padStart(2, '0') + '　' + (point.title.trim() || '名称未設定')
  }

  function select(i: number) {
    setPicking(null)
    index = Math.max(0, Math.min(i, points.length - 1))
    const point = current()
    $('form').hidden = $('.selection').hidden = !point
    $('#empty').hidden = !!point
    $<HTMLButtonElement>('#add').disabled = points.length >= maxPoints
    $('#add').title = points.length >= maxPoints ? 'ラベルは20件まで追加できます' : 'ラベルを追加'
    $<HTMLButtonElement>('#capture').disabled = $<HTMLButtonElement>('#recall').disabled = !point
    if (!point) return
    selection.replaceChildren(...points.map((p, n) => new Option(optionText(p, n), String(n))))
    selection.selectedIndex = index
    $<HTMLButtonElement>('#up').disabled = index === 0
    $<HTMLButtonElement>('#down').disabled = index === points.length - 1
    title.value = point.title
    title.setCustomValidity('')
    caption.value = point.caption
    visible.checked = point.visible
    sync()
  }

  const modelTools = $('.model-tools')
  $('.model-tools span').textContent = options.modelName || 'GLB / glTF をドロップ'
  const input = $<HTMLInputElement>('#model-input')
  const zone = $('.drop-zone')
  const story = $('.story')
  let loading = false
  async function open(files: File[]) {
    if (!files.length || !options.onOpenModel || loading || mode !== 'edit') return
    if (dirty() && !confirm('未保存の変更を破棄して、別のモデルを開きますか？')) return
    loading = true
    zone.hidden = false
    zone.textContent = 'モデルを読み込み中…'
    story.inert = true
    try {
      await options.onOpenModel(files)
    } catch (error) {
      if (!signal.aborted) notify(error instanceof Error ? error.message : 'モデルを読み込めません。')
    } finally {
      story.inert = false
      zone.hidden = true
      loading = false
    }
  }
  $('#open-model').onclick = () => input.click()
  input.onchange = () => {
    const files = Array.from(input.files)
    input.value = ''
    open(files)
  }
  if (options.onOpenModel) {
    story.ondragover = (event) => {
      if (!event.dataTransfer.types.includes('Files')) return
      event.preventDefault()
      if (loading || mode !== 'edit') return
      zone.textContent = 'GLB または glTF と関連ファイルをドロップ'
      zone.hidden = false
    }
    story.ondragleave = (event) => {
      if (!loading && !story.contains(event.relatedTarget as Node)) zone.hidden = true
    }
    story.ondrop = (event) => {
      event.preventDefault()
      zone.hidden = true
      open(Array.from(event.dataTransfer.files))
    }
  }

  const dialog = $<HTMLDialogElement>('dialog')
  const code = $<HTMLTextAreaElement>('dialog textarea')
  const status = $('.code-actions span')
  $('#code').onclick = async () => {
    if (!valid() || !options.generateCode) return
    try {
      code.value = await options.generateCode(structuredClone(points))
      if (signal.aborted) return
      status.textContent = ''
      dialog.showModal()
    } catch {
      notify('コードを生成できません。通信環境を確認してください。')
    }
  }
  $('#close-code').onclick = () => dialog.close()
  $('#copy-code').onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.value)
      status.textContent = 'コピーしました'
    } catch {
      code.select()
      status.textContent = '選択範囲をコピーしてください'
    }
  }
  $('#download-code').onclick = () => download(code.value, 'story.html', 'text/html')

  function show(nextMode: typeof mode, i = index) {
    setPicking(null)
    mode = nextMode
    const editing = mode === 'edit'
    const preview = mode === 'preview'
    $('.story').classList.toggle('editing', editing)
    panel.hidden = !editing
    modelTools.hidden = !editing || !options.onOpenModel
    $('.camera-tools').hidden = !editing
    $('#code').hidden = !editing || !options.generateCode
    $('article').hidden = editing
    $('#preview-status').hidden = !preview
    $('#preview-status').textContent = dirty() ? 'プレビュー中・未保存' : 'プレビュー中'
    $('#edit').hidden = editing || !!readOnly
    $('#edit span').textContent = preview ? '編集に戻る' : 'アノテーション設定'
    $('#preview').hidden = !editing
    $('#save').hidden = mode === 'read'
    $('.toggle').hidden = editing
    $('.source').hidden = mode !== 'read' || !options.sourceUrl
    render(points, editing, preview ? i + 1 : 0)
    if (editing) select(i)
    root.host.scrollTop = 0
    options.onModeChange?.(mode)
  }

  function valid() {
    const missing = points.findIndex((p) => !p.title.trim())
    if (missing < 0) return true
    select(missing)
    title.setCustomValidity('ラベル名を入力してください。')
    title.reportValidity()
    return false
  }

  function patch(props: Partial<AnnotationPoint>) {
    Object.assign(current(), props)
    sync()
  }

  for (const [key, [name, color]] of Object.entries(colors)) {
    const button = document.createElement('button')
    button.type = 'button'
    button.value = key
    button.title = name
    button.setAttribute('aria-label', name)
    button.style.setProperty('--swatch', color)
    button.onclick = () => patch({ color: key as AnnotationPoint['color'] })
    $('#colors').append(button)
  }
  for (const button of sides) button.onclick = () => patch({ side: button.value === 'left' ? 'left' : 'right' })
  $('form').onsubmit = (event) => event.preventDefault()
  title.oninput = () => {
    title.setCustomValidity('')
    patch({ title: title.value })
  }
  caption.oninput = () => patch({ caption: caption.value })
  visible.onchange = () => patch({ visible: visible.checked })
  selection.onchange = () => select(selection.selectedIndex)
  $('#add').onclick = () => setPicking('add')
  $('#move').onclick = () => setPicking('move')
  $('#cancel-pick').onclick = () => setPicking(null)
  root.host.addEventListener(
    'keydown',
    (event) => {
      if ((event as KeyboardEvent).key === 'Escape') setPicking(null)
    },
    { signal },
  )

  function reorder(offset: number) {
    const next = index + offset
    points.splice(next, 0, ...points.splice(index, 1))
    show('edit', next)
  }
  $('#up').onclick = () => reorder(-1)
  $('#down').onclick = () => reorder(1)
  $('#delete').onclick = () => {
    if (!confirm('「' + current().title + '」を削除しますか？')) return
    points.splice(index, 1)
    show('edit')
  }
  $('#reset').onclick = () => {
    if (!confirm('編集中のラベルをすべて初期設定に戻しますか？')) return
    points = structuredClone(defaults)
    show('edit', 0)
  }
  $<HTMLButtonElement>('#edit').disabled = false
  $('#edit').onclick = () => show('edit')
  $('#preview').onclick = () => {
    if (valid()) show('preview')
  }
  $('#cancel').onclick = () => {
    if (dirty() && !confirm('保存していない変更を破棄しますか？')) return
    saved = pending ?? saved
    pending = null
    points = structuredClone(saved)
    show('read')
  }
  $('#save').onclick = () => {
    if (!valid()) return
    if (pending && !confirm('別のタブで設定が更新されています。この編集内容で上書きしますか？')) return
    try {
      if (storageKey) localStorage.setItem(storageKey, serialize(points))
    } catch {
      notify('保存できません。編集画面からJSONを書き出してください。')
      return
    }
    pending = null
    saved = structuredClone(points)
    show('read')
    notify(storageKey ? 'このブラウザに保存しました' : '表示に反映しました')
    options.onSave?.(structuredClone(saved))
  }
  if (storageKey)
    window.addEventListener(
      'storage',
      (event) => {
        if (event.key !== storageKey && event.key !== null) return
        let incoming
        try {
          incoming = event.newValue === null ? structuredClone(defaults) : parseSettings(event.newValue)
        } catch {
          return
        }
        if (mode !== 'read') {
          pending = incoming
          notify('別のタブで設定が更新されました。編集中の内容はそのままです。')
          return
        }
        saved = incoming
        points = structuredClone(saved)
        render(points, false, 0)
        notify('別のタブで保存した設定を反映しました')
      },
      { signal },
    )
  window.addEventListener(
    'beforeunload',
    (event) => {
      if (dirty()) {
        event.preventDefault()
        event.returnValue = true
      }
    },
    { signal },
  )
  $('#import').onclick = () => file.click()
  file.onchange = async () => {
    const input = file.files[0]
    file.value = ''
    if (!input) return
    try {
      if (input.size > 100000) throw Error()
      const imported = parseSettings(await input.text())
      if (signal.aborted) return
      if (dirty() && !confirm('編集中の変更を読み込んだ設定で置き換えますか？')) return
      points = imported
      show('edit', 0)
      notify('設定を読み込みました。確認後に保存してください。')
    } catch {
      notify('読み込めません。このモデルの設定JSONを選んでください。')
    }
  }
  $('#export').onclick = () => {
    if (!valid()) return
    download(serialize(points), 'annotations.json', 'application/json')
  }
  function download(text: string, name: string, type: string) {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([text], { type }))
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  return {
    start() {
      show(options.startEditing && !readOnly ? 'edit' : 'read')
    },
    getPoints() {
      return structuredClone(saved)
    },
    follow(i: number) {
      if (i < 0) return
      if (mode === 'edit') select(i)
      else index = i
    },
    current,
    capture(view: Pick<AnnotationPoint, 'position' | 'focus'>) {
      if (!current()) return
      patch(view)
      notify('「' + current().title + '」の視点を記録しました。保存して表示で確定します。')
    },
    get picking() {
      return picking
    },
    place(location: Pick<AnnotationPoint, 'target' | 'position' | 'anchor' | 'focus' | 'side'>) {
      if (picking === 'add') {
        points.push({ title: '新しいラベル', caption: '', color: 'amber', visible: true, ...location })
        show('edit', points.length - 1)
        title.select()
      } else {
        Object.assign(current(), location, { visible: true })
        show('edit')
      }
    },
    miss() {
      $('.pick-note span').textContent = 'モデル上を選んでください'
    },
  }
}
