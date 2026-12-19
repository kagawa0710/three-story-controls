import { Matrix4, PerspectiveCamera, Quaternion, Spherical, Vector2, Vector3 } from 'three'
import { CameraAction, CameraRig } from '../CameraRig'

export function createOrbit(
  viewport: HTMLElement,
  rig: CameraRig,
  enabled: () => boolean,
  changed: () => void,
  signal: AbortSignal,
) {
  const camera = rig.camera as PerspectiveCamera
  const up = rig.getAxisVectorFor(CameraAction.Pan)
  const toY = new Quaternion().setFromUnitVectors(up, new Vector3(0, 1, 0))
  const fromY = toY.clone().invert()
  const focus = new Vector3()
  const position = new Vector3()
  const pointers = new Map<number, Vector2>()
  let dragged = false
  let origin = new Vector2()

  function apply() {
    const quaternion = new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(position, focus, up))
    rig.setWorldCoordinates({ position, quaternion })
    changed()
  }

  function zoom(factor: number) {
    const distance = position.distanceTo(focus)
    const radius = Math.max(camera.near * 2, Math.min(distance * factor, camera.far * 0.8))
    position.sub(focus).setLength(radius).add(focus)
    apply()
  }

  function pan(dx: number, dy: number) {
    const unit = (2 * position.distanceTo(focus) * Math.tan((camera.fov * Math.PI) / 360)) / viewport.clientHeight
    const offset = new Vector3(-dx * unit, dy * unit, 0).applyQuaternion(rig.getWorldCoordinates().quaternion)
    position.add(offset)
    focus.add(offset)
  }

  viewport.addEventListener(
    'wheel',
    (event) => {
      if (!enabled()) return
      event.preventDefault()
      const delta = event.deltaY * (event.deltaMode === 0 ? 1 : 16)
      zoom(Math.exp(Math.max(-0.4, Math.min(delta * 0.0015, 0.4))))
    },
    { passive: false, signal },
  )
  viewport.addEventListener(
    'pointerdown',
    (event) => {
      if (!enabled() || event.button !== 0) return
      const point = new Vector2(event.clientX, event.clientY)
      if (!pointers.size) origin = point.clone()
      pointers.set(event.pointerId, point)
      dragged = pointers.size > 1
      viewport.setPointerCapture(event.pointerId)
    },
    { signal },
  )
  viewport.addEventListener(
    'pointermove',
    (event) => {
      const last = pointers.get(event.pointerId)
      if (!last || !enabled()) return
      const next = new Vector2(event.clientX, event.clientY)
      if (!dragged && origin.distanceTo(next) < 4) return
      dragged = true
      const dx = next.x - last.x
      const dy = next.y - last.y
      const other = [...pointers.values()].find((point) => point !== last)
      if (other) {
        pan(dx / 2, dy / 2)
        zoom(Math.max(1, last.distanceTo(other)) / Math.max(1, next.distanceTo(other)))
      } else if (event.shiftKey) {
        pan(dx, dy)
        apply()
      } else {
        const angles = new Spherical().setFromVector3(position.clone().sub(focus).applyQuaternion(toY))
        angles.theta -= dx * 0.008
        angles.phi -= dy * 0.008
        position.setFromSpherical(angles.makeSafe()).applyQuaternion(fromY).add(focus)
        apply()
      }
      last.copy(next)
    },
    { signal },
  )
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    viewport.addEventListener(type, (event: PointerEvent) => pointers.delete(event.pointerId), { signal })
  }
  return {
    set(eye: Vector3, aim: Vector3) {
      position.copy(eye)
      focus.copy(aim)
      apply()
    },
    zoom,
    focus,
    get dragged() {
      return dragged
    },
  }
}
