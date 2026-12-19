import { DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { AnnotationEditor, CameraRig } from 'three-story-controls'
import { createIsland } from './island.js'
import { defaults, overview, storageKey } from './settings.mjs'
import { generateViewer } from './viewer.mjs'

const scene = new Scene()
const renderer = new WebGLRenderer({ antialias: true, alpha: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.autoUpdate = false
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
const camera = new PerspectiveCamera(39, 1, 0.1, 100)
const rig = new CameraRig(camera, scene)
const sun = new DirectionalLight(0xffe0b5, 2.55)
sun.position.set(-5, 9, 5)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
sun.shadow.normalBias = 0.025
scene.add(sun, new HemisphereLight(0xd9efff, 0xc2c4ee, 1.7))

let editor
function mount(story) {
  renderer.shadowMap.needsUpdate = true
  editor = new AnnotationEditor({
    container: document.querySelector('#story'),
    rig,
    renderer,
    targets: story.targets,
    title: story.title,
    overview: story.overview,
    points: story.points,
    storageKey: story.storageKey,
    focusDistance: 5,
    homeUrl: '../index.html',
    sourceUrl: 'https://github.com/kagawa0710/three-story-controls/tree/dev/examples/demos/story-points',
    startEditing: !!story.fileName || new URL(location.href).searchParams.has('edit'),
    modelName: story.fileName,
    async onOpenModel(files) {
      const { loadModel, disposeModel } = await import('./model.mjs')
      const next = await loadModel(files)
      editor.dispose()
      disposeModel(story.root)
      scene.add(next.root)
      document.title = next.title + ' | Three Story Controls'
      mount(next)
    },
    generateCode: (points) => generateViewer(story, points),
    onModeChange(mode) {
      const url = new URL(location.href)
      if (mode === 'read') url.searchParams.delete('edit')
      else url.searchParams.set('edit', '1')
      history.replaceState(null, '', url)
    },
  })
}

const targets = createIsland(scene)
mount({ targets, root: targets.island, title: '岬の灯台', overview, points: defaults, storageKey })
