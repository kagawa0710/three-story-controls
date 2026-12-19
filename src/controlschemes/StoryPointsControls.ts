import { EventDispatcher, Matrix4, Object3D, Vector3, Quaternion } from 'three'
import { BaseControls, UpdatePOIsEvent, ExitPOIsEvent, POIsControlsEventMap } from './BaseControls'
import { KeyboardAdaptor } from '../adaptors/KeyboardAdaptor'
import { CameraAction, CameraRig } from '../CameraRig'

export interface StoryPointMarker {
  /** Camera position */
  position: Vector3
  /** Camera quaternion */
  quaternion: Quaternion
  /** Transition duration, defaults to 1 */
  duration?: number
  /** Transition easing, defaults to power1 */
  ease?: string
  /** Use spherical interpolation for rotation, defaults to true */
  useSlerp?: boolean
  /** Plain text displayed in the controls' captionElement. */
  caption?: string
  /** A button that selects this point and receives aria-current="step" when selected. */
  element?: HTMLElement
}

/** The camera looks at the object's world origin on selection unless a quaternion is supplied. */
export interface ModelStoryPoint extends Omit<StoryPointMarker, 'quaternion'> {
  /** Mesh or group to frame and select from raycast hits. */
  target: Object3D
  /** Button in an overlay covering the camera viewport. Call update() before rendering. */
  annotation?: HTMLElement
  /** Position of the annotation in target-local coordinates. Defaults to the origin. */
  anchor?: Vector3
  /** Camera aim in target-local coordinates, independent of the label position. */
  focus?: Vector3
  /** Fixed orientation overriding automatic aiming. */
  quaternion?: Quaternion
}

/** Fired once per selection, with the destination index and its marker. */
export interface StoryPointChangeEvent {
  type: 'change'
  index: number
  point: StoryPointMarker | ModelStoryPoint
}

/**
 * Properties that can be passed to the {@link three-story-controls#StoryPointsControls} constructor
 */
export interface StoryPointsControlsProps {
  /** Wrap at either end instead of emitting ExitPOIs. Defaults to false. */
  cycle?: boolean
  /** Use keyboard arrow keys as navigation, defaults to true */
  useKeyboard?: boolean
  /** Dedicated text container for the selected point. */
  captionElement?: HTMLElement
}

const defaultProps: StoryPointsControlsProps = {
  cycle: false,
  useKeyboard: true,
}

/**
 * Control scheme to transition the camera between given points in world space.
 * @remarks
 * See {@link three-story-controls#StoryPointsControlsProps} for all properties that can be passed to the constructor.
 *
 * Use {@link StoryPointMarker} for a fixed view or {@link ModelStoryPoint} to look at a scene object.
 *
 * {@link https://kagawa0710.github.io/three-story-controls/examples/demos/story-points/ | DEMO }
 *
 * @example
 * ```js
 *
 * const controls = new StoryPointsControls(rig, [
 *   { position: new Vector3(0, 2, 8), target: model, caption: 'Overview', element: overviewButton },
 *   { position: new Vector3(1, 4, 3), target: lamp, caption: 'Lantern', element: lampButton },
 * ], { captionElement: description })
 * controls.enable()
 * controls.goToPOI(0)
 * ```
 */
export class StoryPointsControls
  extends EventDispatcher<POIsControlsEventMap & { change: StoryPointChangeEvent }>
  implements BaseControls
{
  readonly cameraRig: CameraRig
  private keyboardAdaptor: KeyboardAdaptor
  private pois: (StoryPointMarker | ModelStoryPoint)[]
  private captionElement?: HTMLElement
  private annotations: ModelStoryPoint[]
  private projected = new Vector3()
  private currentIndex: number | null = null
  private upcomingIndex: number | null = null
  private enabled = false
  private cycle: boolean
  private useKeyboard: boolean

  constructor(
    cameraRig: CameraRig,
    pois: (StoryPointMarker | ModelStoryPoint)[] = [],
    props: StoryPointsControlsProps = {},
  ) {
    super()
    this.cameraRig = cameraRig
    this.pois = pois
    this.annotations = pois.filter((point): point is ModelStoryPoint => 'target' in point && !!point.annotation)
    Object.assign(this, defaultProps, props)
    if (this.useKeyboard) {
      this.keyboardAdaptor = new KeyboardAdaptor({
        type: 'discrete',
        keyMapping: {
          next: ['ArrowDown', 'ArrowRight'],
          prev: ['ArrowUp', 'ArrowLeft'],
        },
      })
      this.onKey = this.onKey.bind(this)
    }
    this.onElementClick = this.onElementClick.bind(this)
    this.onCameraStart = this.onCameraStart.bind(this)
    this.onCameraUpdate = this.onCameraUpdate.bind(this)
    this.onCameraEnd = this.onCameraEnd.bind(this)
  }

  /** Last reached point. During a flight, use the change event for the selected destination. */
  getCurrentIndex(): number {
    return this.currentIndex
  }

  nextPOI(): void {
    if (!this.pois.length) return
    const next = (this.upcomingIndex ?? this.currentIndex ?? -1) + 1
    if (next >= this.pois.length && !this.cycle) {
      this.dispatchEvent({
        type: 'ExitPOIs',
        exitFrom: 'end',
      } as ExitPOIsEvent)
    } else {
      this.goToPOI(next % this.pois.length)
    }
  }

  prevPOI(): void {
    if (!this.pois.length) return
    const prev = (this.upcomingIndex ?? this.currentIndex ?? 0) - 1
    if (prev < 0 && !this.cycle) {
      this.dispatchEvent({
        type: 'ExitPOIs',
        exitFrom: 'start',
      } as ExitPOIsEvent)
    } else {
      this.goToPOI((prev + this.pois.length) % this.pois.length)
    }
  }

  /** Select the nearest registered ancestor. A world-space hit selects the closest anchor on that object. */
  goToObject(object: Object3D, hit?: Vector3): boolean {
    if (this.cameraRig.isMoving() && this.upcomingIndex === null) return false
    for (let node = object; node; node = node.parent) {
      let index = -1
      let distance = Infinity
      for (const [i, point] of this.pois.entries()) {
        if (!('target' in point) || point.target !== node) continue
        if (!hit) {
          index = i
          break
        }
        const anchor = point.anchor ?? point.focus ?? new Vector3()
        const d = node.localToWorld(anchor.clone()).distanceToSquared(hit)
        if (d < distance) {
          index = i
          distance = d
        }
      }
      if (index !== -1) {
        this.goToPOI(index)
        return true
      }
    }
    return false
  }

  goToPOI(index: number): void {
    const point = this.pois[index]
    if (!Number.isInteger(index) || !point) throw new RangeError('Invalid story point index')
    if (this.cameraRig.isMoving() && this.upcomingIndex === null) return

    let quaternion = point.quaternion
    if (!quaternion && 'target' in point) {
      const target = point.target.localToWorld(point.focus?.clone() ?? new Vector3())
      const up = this.cameraRig.getAxisVectorFor(CameraAction.Pan)
      quaternion = new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(point.position, target, up))
    }

    const previous = this.upcomingIndex ?? this.currentIndex
    this.upcomingIndex = index
    this.cameraRig.flyTo(point.position, quaternion, point.duration, point.ease, point.useSlerp, true)
    if (previous !== index) {
      if (previous !== null) this.setCurrent(this.pois[previous], false)
      this.setCurrent(point, true)
      if (this.captionElement) this.captionElement.textContent = point.caption ?? ''
      this.dispatchEvent({ type: 'change', index, point })
    }
  }

  enable(): void {
    if (this.enabled) return
    if (!this.cameraRig.isMoving()) this.onCameraEnd()
    for (const point of this.pois) point.element?.addEventListener('click', this.onElementClick)
    for (const { annotation } of this.annotations) {
      annotation.hidden = true
      annotation.addEventListener('click', this.onElementClick)
    }
    if (this.useKeyboard) {
      this.keyboardAdaptor.connect()
      this.keyboardAdaptor.addEventListener('trigger', this.onKey)
    }
    this.cameraRig.addEventListener('CameraMoveStart', this.onCameraStart)
    this.cameraRig.addEventListener('CameraMoveUpdate', this.onCameraUpdate)
    this.cameraRig.addEventListener('CameraMoveEnd', this.onCameraEnd)
    this.enabled = true
  }

  disable(): void {
    for (const point of this.pois) point.element?.removeEventListener('click', this.onElementClick)
    for (const { annotation } of this.annotations) {
      annotation.removeEventListener('click', this.onElementClick)
      annotation.hidden = true
    }
    if (this.useKeyboard) {
      this.keyboardAdaptor.disconnect()
      this.keyboardAdaptor.removeEventListener('trigger', this.onKey)
    }
    this.cameraRig.removeEventListener('CameraMoveStart', this.onCameraStart)
    this.cameraRig.removeEventListener('CameraMoveUpdate', this.onCameraUpdate)
    this.cameraRig.removeEventListener('CameraMoveEnd', this.onCameraEnd)
    this.enabled = false
  }

  /** Project annotations into a positioned overlay with the same bounds as the canvas. */
  update(): void {
    if (!this.enabled || !this.annotations.length) return
    const { camera } = this.cameraRig
    camera.updateWorldMatrix(true, false)
    for (const { target, annotation, anchor } of this.annotations) {
      if (anchor) this.projected.copy(anchor)
      else this.projected.set(0, 0, 0)
      const { x, y, z } = target.localToWorld(this.projected).project(camera)
      let visible = Math.abs(x) <= 1 && Math.abs(y) <= 1 && Math.abs(z) <= 1
      for (let node = target; visible && node; node = node.parent) visible = node.visible
      if (annotation.hidden !== !visible) annotation.hidden = !visible
      if (visible) {
        annotation.style.left = (1 + x) * 50 + '%'
        annotation.style.top = (1 - y) * 50 + '%'
      }
    }
  }

  isEnabled(): boolean {
    return this.enabled
  }

  private setCurrent(point: StoryPointMarker | ModelStoryPoint, active: boolean): void {
    for (const element of [point.element, 'target' in point && point.annotation]) {
      if (!element) continue
      if (active) element.setAttribute('aria-current', 'step')
      else element.removeAttribute('aria-current')
    }
  }

  private onElementClick(event: MouseEvent): void {
    const index = this.pois.findIndex(
      (point) =>
        point.element === event.currentTarget || ('target' in point && point.annotation === event.currentTarget),
    )
    if (index !== -1) this.goToPOI(index)
  }

  private updatePois(progress: number): void {
    if (this.upcomingIndex === null) return
    this.dispatchEvent({
      type: 'update',
      currentIndex: this.currentIndex,
      upcomingIndex: this.upcomingIndex,
      progress,
    } as UpdatePOIsEvent)
  }

  private onCameraStart(): void {
    this.updatePois(0)
  }

  private onCameraUpdate(event): void {
    this.updatePois(event.progress)
  }

  private onCameraEnd(): void {
    if (this.upcomingIndex === null) return
    this.currentIndex = this.upcomingIndex
    this.upcomingIndex = null
  }

  private onKey(event): void {
    if (event.trigger === 'next') {
      this.nextPOI()
    } else if (event.trigger === 'prev') {
      this.prevPOI()
    }
  }
}
