import type { Object3D, WebGLRenderer } from 'three'
import type { CameraRig } from '../CameraRig'

export const colors = {
  amber: ['琥珀', '#ffcd82'],
  mint: ['ミント', '#82e5cd'],
  sky: ['空色', '#99caff'],
  rose: ['珊瑚', '#ffaba4'],
  lilac: ['藤色', '#d8b9ff'],
}

export interface AnnotationView {
  /** Key in the targets map. */
  target: string
  /** Camera position in world coordinates. */
  position: [number, number, number]
  /** Aim in target-local coordinates. Defaults to the origin. */
  focus?: [number, number, number]
  title: string
  caption: string
}

export interface AnnotationPoint extends AnnotationView {
  /** Label position in target-local coordinates. */
  anchor: [number, number, number]
  color: 'amber' | 'mint' | 'sky' | 'rose' | 'lilac'
  side: 'left' | 'right'
  visible: boolean
}

export interface AnnotationEditorOptions {
  /** A dedicated element with a nonzero height. */
  container: HTMLElement
  /** Use a perspective camera. The editor controls its pose and projection while mounted. */
  rig: CameraRig
  /** The editor mounts this renderer's canvas and sizes it to the viewport. */
  renderer: WebGLRenderer
  /** Stable keys mapped to pickable meshes or groups in the rig's scene. */
  targets: Record<string, Object3D>
  overview: AnnotationView
  /** Initial labels and reset defaults. */
  points?: readonly AnnotationPoint[]
  /** Optional heading for the overview, independent of its chapter title. */
  title?: string
  /** Distance from a newly picked point. Defaults to 30 percent of its distance from the overview camera. */
  focusDistance?: number
  /** Enable local persistence and cross-tab sync for this key. */
  storageKey?: string
  /** Hide the editor and show only the viewer. */
  readOnly?: boolean
  startEditing?: boolean
  onSave?: (points: AnnotationPoint[]) => void
  onModeChange?: (mode: 'edit' | 'read' | 'preview') => void
  /** Enable local file selection and drop handling in edit mode. */
  onOpenModel?: (files: File[]) => Promise<void>
  /** Provide viewer HTML for the current draft to enable copying and downloading. */
  generateCode?: (points: AnnotationPoint[]) => string | Promise<string>
  /** Model filename displayed in the editor. */
  modelName?: string
  homeUrl?: string
  sourceUrl?: string
}
export const maxPoints = 20
const vector = (v: unknown) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)

export function validView(view: AnnotationView, targets: Record<string, Object3D>) {
  return (
    typeof view.target === 'string' &&
    Object.hasOwn(targets, view.target) &&
    targets[view.target]?.isObject3D &&
    vector(view.position) &&
    (view.focus === undefined || vector(view.focus)) &&
    typeof view.title === 'string' &&
    !!view.title.trim() &&
    typeof view.caption === 'string'
  )
}

/** Parse version 1 annotation JSON, checking coordinates and matching target keys. */
export function parseAnnotations(json: string, targets: Record<string, Object3D>): AnnotationPoint[] {
  const { version, points } = JSON.parse(json)
  if (version !== 1 || !Array.isArray(points) || points.length > maxPoints) throw Error('Invalid annotation file')
  return points.map((point: AnnotationPoint) => {
    const { title, caption, target, anchor, focus, position, side, color, visible } = point
    if (
      !validView(point, targets) ||
      title.length > 24 ||
      caption.length > 240 ||
      !vector(anchor) ||
      !['left', 'right'].includes(side) ||
      typeof color !== 'string' ||
      !Object.hasOwn(colors, color) ||
      typeof visible !== 'boolean'
    ) {
      throw Error('Invalid annotation for target ' + target)
    }
    return { title, caption, target, anchor, ...(focus ? { focus } : {}), position, side, color, visible }
  })
}

/** Export the same versioned JSON format as the editor's download action. */
export function serializeAnnotations(points: readonly AnnotationPoint[]): string {
  return JSON.stringify(
    { version: 1, points },
    ['version', 'points', 'title', 'caption', 'target', 'position', 'anchor', 'focus', 'side', 'color', 'visible'],
    2,
  )
}
