import { PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three'
import { StoryPointsControls, ModelStoryPoint } from '../controlschemes/StoryPointsControls'
import { SwipeAdaptor } from '../adaptors/SwipeAdaptor'
import { colors, validView, AnnotationPoint, AnnotationView, AnnotationEditorOptions } from './settings'
import { createPanel } from './panel'
import { createOrbit } from './orbit'
import template from './template.html?raw'
import css from './style.css?raw'

function layoutPins(annotations: HTMLElement, points: ModelStoryPoint[]) {
  if (annotations.hidden) return
  const width = annotations.clientWidth
  const height = annotations.clientHeight
  const occupied: { left: number; right: number; y: number }[] = []
  const pins = points.map((p) => p.annotation).filter((pin) => pin && !pin.hidden)
  pins.sort((a, b) => Number(b.hasAttribute('aria-current')) - Number(a.hasAttribute('aria-current')))
  const widths = pins.map((pin) => (pin.firstElementChild as HTMLElement).offsetWidth)
  for (const [i, pin] of pins.entries()) {
    const x = (parseFloat(pin.style.left) * width) / 100
    const y = (parseFloat(pin.style.top) * height) / 100
    const w = widths[i]
    const arm = Math.min(width * 0.09, 90)
    const preferredLeft = pin.dataset.side === 'left'
    const fits = (preferredLeft ? x : width - x) >= w + 24
    const left = fits ? preferredLeft : x > width / 2
    const length = Math.max(8, Math.min(arm, (left ? x : width - x) - w - 8))
    const start = left ? x - length - w : x + length
    const shifts = [0, -46, 46, -92, 92]
    const shift =
      shifts.find(
        (dy) =>
          y + dy > 20 &&
          y + dy < height - 20 &&
          occupied.every((box) => Math.abs(box.y - y - dy) >= 43 || start > box.right || start + w < box.left),
      ) ?? 0
    occupied.push({ left: start, right: start + w, y: y + shift })
    pin.classList.toggle('left', left)
    pin.style.setProperty('--arm', length + 'px')
    pin.style.setProperty('--shift', shift + 'px')
    pin.style.setProperty('--line-length', Math.hypot(length, shift) + 'px')
    pin.style.setProperty('--angle', Math.atan2(shift, left ? -length : length) + 'rad')
  }
}

/** Mounts a viewer and visual annotation editor in an isolated shadow root. */
export class AnnotationEditor {
  private instance: ReturnType<typeof mount> | null

  constructor(options: AnnotationEditorOptions) {
    this.instance = mount(options)
  }

  /** Return a copy of the saved annotations, excluding pending edits. */
  getPoints(): AnnotationPoint[] {
    return this.instance?.getPoints() ?? []
  }

  /** Refresh labels and the canvas after external transforms or animation. */
  update(): void {
    this.instance?.draw()
  }

  /** Release listeners and the panel without disposing caller-owned Three.js resources. */
  dispose(): void {
    this.instance?.dispose()
    this.instance = null
  }
}

function mount(options: AnnotationEditorOptions) {
  const { container, rig, renderer, targets, overview, focusDistance } = options
  if (!validView(overview, targets) || Object.values(targets).some((target) => !target?.isObject3D))
    throw Error('Invalid overview or target')
  if (focusDistance !== undefined && (!Number.isFinite(focusDistance) || focusDistance <= 0))
    throw Error('Invalid focus distance')
  if (!(rig.camera as PerspectiveCamera).isPerspectiveCamera)
    throw Error('AnnotationEditor requires a perspective camera')
  const camera = rig.camera as PerspectiveCamera
  const initialFov = camera.fov
  const initialAspect = camera.aspect
  const initialPose = rig.getWorldCoordinates()
  const size = renderer.getSize(new Vector2())
  const { parentNode, nextSibling } = renderer.domElement
  const events = new AbortController()
  const { signal } = events
  const host = document.createElement('div')
  host.style.height = '100%'
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = '<style>' + css + '</style>' + template
  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  if (options.homeUrl) $<HTMLAnchorElement>('.brand').href = options.homeUrl
  if (options.sourceUrl) $<HTMLAnchorElement>('.source').href = options.sourceUrl
  const viewport = $('.viewport')
  const annotations = $('.annotations')
  const nav = $('nav')
  const toggle = $('.toggle')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const counter = $('.counter')
  const number = (n: number) => String(n).padStart(2, '0')
  const vector = (values: number[]) => new Vector3().fromArray(values)
  const editor = createPanel(root, options, signal, renderStory, updateLabel)
  const objects = Object.values(targets)
  const roots = objects.filter((object) => {
    for (let ancestor = object.parent; ancestor; ancestor = ancestor.parent)
      if (objects.includes(ancestor)) return false
    return true
  })
  container.append(host)
  viewport.append(renderer.domElement)
  let controls: StoryPointsControls
  let points: ModelStoryPoint[] = []
  let editing = false
  let active = 0

  const orbit = createOrbit(
    viewport,
    rig,
    () => editing,
    () => {
      const { position, quaternion } = rig.getWorldCoordinates()
      for (const point of points) Object.assign(point, { position, quaternion })
      draw()
    },
    signal,
  )

  function frame(view: AnnotationView) {
    const aim = targets[view.target].localToWorld(vector(view.focus ?? [0, 0, 0]))
    orbit.set(vector(view.position), aim)
  }
  $('#home-view').onclick = () => frame(overview)
  $('#recall').onclick = () => frame(editor.current())
  $('#zoom-in').onclick = () => orbit.zoom(0.8)
  $('#zoom-out').onclick = () => orbit.zoom(1.25)
  $('#capture').onclick = () => {
    const point = editor.current()
    editor.capture({
      position: rig.getWorldCoordinates().position.toArray(),
      focus: targets[point.target].worldToLocal(orbit.focus.clone()).toArray(),
    })
  }

  function stylePin(pin: HTMLElement, data: AnnotationPoint) {
    const text = data.title.trim() || '名称未設定'
    pin.firstChild.textContent = text
    pin.title = text
    pin.style.setProperty('--accent', colors[data.color][1])
    pin.dataset.side = data.side
    pin.classList.toggle('unlisted', !data.visible)
  }

  function updateLabel(i: number, data: AnnotationPoint) {
    const pin = points[i + 1].annotation
    stylePin(pin, data)
    if (active !== i + 1) controls.goToPOI(i + 1)
    layoutPins(annotations, points)
  }

  function marker(data: AnnotationPoint | AnnotationView, index: number) {
    const element = document.createElement('button')
    const label = document.createElement('span')
    label.textContent = number(index + 1)
    element.append(label, data.title)
    element.style.setProperty('--accent', colors['color' in data ? data.color : 'amber'][1])
    nav.append(element)
    const point: ModelStoryPoint = {
      target: targets[data.target],
      caption: data.caption,
      position: vector(data.position),
      element,
      duration: 0,
    }
    if (data.focus) point.focus = vector(data.focus)
    if ('anchor' in data && 'visible' in data) {
      point.anchor = vector(data.anchor)
      if (editing || data.visible) {
        const pin = document.createElement('button')
        pin.className = 'pin'
        pin.append(document.createElement('span'))
        stylePin(pin, data)
        annotations.append(pin)
        point.annotation = pin
      }
    }
    return point
  }

  function renderStory(data: AnnotationPoint[], edit: boolean, initial: number) {
    const pose = editing && edit ? rig.getWorldCoordinates() : null
    controls?.disable()
    if (rig.isMoving()) {
      const { position, quaternion } = rig.getWorldCoordinates()
      rig.flyTo(position, quaternion, 0, undefined, true, true)
    }
    editing = edit
    annotations.replaceChildren()
    annotations.hidden = false
    toggle.setAttribute('aria-pressed', 'true')
    nav.replaceChildren()
    points = [overview, ...data].map(marker)
    controls = new StoryPointsControls(rig, points, {
      captionElement: $('.caption'),
      useKeyboard: false,
      cycle: true,
    })
    controls.addEventListener('change', ({ index }) => {
      active = index
      counter.textContent = number(index + 1) + ' / ' + number(points.length)
      editor.follow(index - 1)
      if (!editing) {
        const title = $('article h1')
        title.textContent = index === 0 ? (options.title ?? overview.title) : data[index - 1].title
        title.classList.toggle('long-title', title.textContent.length > 7)
        const button = points[index].element
        const offset = button.offsetTop - nav.offsetTop
        if (offset < nav.scrollTop) nav.scrollTop = offset
        else if (offset + button.offsetHeight > nav.scrollTop + nav.clientHeight) {
          nav.scrollTop = offset + button.offsetHeight - nav.clientHeight
        }
      }
    })
    controls.enable()
    controls.goToPOI(points[initial] ? initial : 0)
    if (editing && pose) orbit.set(pose.position, orbit.focus)
    else if (editing) frame(overview)
    setMotion()
    resize()
    $('.pagination').hidden = toggle.hidden = !data.length || editing
  }

  $('.next').onclick = () => controls.nextPOI()
  $('.previous').onclick = () => controls.prevPOI()
  toggle.onclick = () => {
    annotations.hidden = !annotations.hidden
    toggle.setAttribute('aria-pressed', String(!annotations.hidden))
    if (!annotations.hidden) layoutPins(annotations, points)
  }

  const swipe = new SwipeAdaptor({ domElement: viewport })
  let swiped = false
  viewport.addEventListener('pointerdown', () => {
    swiped = false
  })
  swipe.addEventListener('trigger', (event) => {
    if (!('x' in event) || typeof event.x !== 'number') return
    const { x } = event
    if (editing) return
    swiped = true
    if (x < 0) controls.nextPOI()
    if (x > 0) controls.prevPOI()
  })
  swipe.connect()

  const raycaster = new Raycaster()
  const pointer = new Vector2()
  viewport.addEventListener('click', (event) => {
    if (swiped || (editing && orbit.dragged)) return
    const bounds = viewport.getBoundingClientRect()
    pointer.set(
      (2 * (event.clientX - bounds.left)) / bounds.width - 1,
      1 - (2 * (event.clientY - bounds.top)) / bounds.height,
    )
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects(roots, true).find(({ object }) => 'isMesh' in object && object.isMesh)
    if (editor.picking) {
      if (!hit) return editor.miss()
      let object = hit.object
      while (!objects.includes(object)) object = object.parent
      const target = Object.keys(targets).find((key) => targets[key] === object)
      const anchor = object.worldToLocal(hit.point.clone()).toArray()
      const offset = rig.getWorldCoordinates().position.sub(hit.point)
      offset.setLength(focusDistance ?? offset.length() * 0.3)
      editor.place({
        target,
        anchor,
        focus: anchor,
        position: hit.point.clone().add(offset).toArray(),
        side: pointer.x < 0 ? 'left' : 'right',
      })
    } else if (hit) {
      controls.goToObject(hit.object, hit.point)
    }
  })

  function draw() {
    if (signal.aborted) return
    controls.update()
    layoutPins(annotations, points)
    renderer.render(rig.scene, camera)
  }

  function resize() {
    if (signal.aborted || !viewport.clientWidth || !viewport.clientHeight) return
    camera.aspect = viewport.clientWidth / viewport.clientHeight
    camera.fov = Math.max(
      initialFov,
      (2 * Math.atan(Math.tan((initialFov * Math.PI) / 360) / camera.aspect) * 180) / Math.PI,
    )
    camera.updateProjectionMatrix()
    renderer.setSize(viewport.clientWidth, viewport.clientHeight, false)
    draw()
  }

  function setMotion() {
    for (const point of points) point.duration = editing || reducedMotion.matches ? 0 : 0.7
  }

  host.tabIndex = 0
  host.addEventListener(
    'keydown',
    (event) => {
      if (editing || event.altKey || event.ctrlKey || event.metaKey) return
      if (['ArrowLeft', 'ArrowUp'].includes(event.key)) controls.prevPOI()
      else if (['ArrowRight', 'ArrowDown'].includes(event.key)) controls.nextPOI()
      else return
      event.preventDefault()
    },
    { signal },
  )
  editor.start()
  reducedMotion.addEventListener('change', setMotion, { signal })
  const observer = new ResizeObserver(resize)
  observer.observe(viewport)
  rig.addEventListener('CameraMoveUpdate', draw)
  return {
    draw,
    getPoints: editor.getPoints,
    dispose() {
      events.abort()
      observer.disconnect()
      rig.removeEventListener('CameraMoveUpdate', draw)
      controls.disable()
      swipe.disconnect()
      rig.flyTo(initialPose.position, initialPose.quaternion, 0, undefined, true, true)
      camera.fov = initialFov
      camera.aspect = initialAspect
      camera.updateProjectionMatrix()
      renderer.setSize(size.x, size.y, false)
      renderer.domElement.remove()
      if (parentNode)
        parentNode.insertBefore(renderer.domElement, nextSibling?.parentNode === parentNode ? nextSibling : null)
      host.remove()
    },
  }
}
