const literal = (value) => JSON.stringify(value, null, 2).replaceAll('<', '\\u003c')

export async function generateViewer(story, points) {
  const { title, overview, fileName, root } = story
  let setup
  if (fileName) {
    setup = `import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
const gltf = await new GLTFLoader().loadAsync(${literal('./' + encodeURIComponent(fileName))}).catch(error => {
  container.textContent = 'モデルを読み込めません。ファイルの配置と関連ファイルを確認してください。'
  throw error
})
const model = new THREE.Group()
model.scale.setScalar(${root.scale.x})
model.position.fromArray(${literal(root.position.toArray())})
model.add(gltf.scene)
scene.add(model)
const targets = { model }`
  } else {
    const response = await fetch(new URL('./island.js', import.meta.url))
    if (!response.ok) throw Error()
    setup = (await response.text()) + '\nconst targets = createIsland(scene)'
  }
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>3D Story</title>
<link rel="icon" href="data:,">
<style>
body { margin: 0; background: #101928; color: #fff; font-family: system-ui, sans-serif }
#story { height: 100dvh }
</style>
<script type="importmap">
{
  "imports": {
    "three": "https://unpkg.com/three@0.185.1/build/three.module.js",
    "three/addons/": "https://unpkg.com/three@0.185.1/examples/jsm/",
    "gsap": "https://unpkg.com/gsap@3.15.0/index.js",
    "three-story-controls": "https://unpkg.com/@kagawa0710/three-story-controls@2.1.0/dist/three-story-controls.esm.min.js"
  }
}
</script>
</head>
<body>
<div id="story">3Dモデルを読み込み中…</div>
<script type="module">
import * as THREE from 'three'
import { CameraRig, AnnotationEditor } from 'three-story-controls'

const container = document.getElementById('story')
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 100)
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
const sun = new THREE.DirectionalLight(0xffe0b5, 2.55)
sun.position.set(-5, 9, 5)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
sun.shadow.normalBias = 0.025
scene.add(sun, new THREE.HemisphereLight(0xd9efff, 0xc2c4ee, 1.7))

${setup}

const story = ${literal({ title, overview, points })}
document.title = story.title
container.replaceChildren()
new AnnotationEditor({
  ...story,
  container,
  rig: new CameraRig(camera, scene),
  renderer,
  targets,
  readOnly: true,
})
</script>
</body>
</html>`
}
