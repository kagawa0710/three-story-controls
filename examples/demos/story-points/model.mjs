import { Box3, Group, LoadingManager, Sphere } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export function disposeModel(root) {
  const resources = new Set()
  root.traverse((object) => {
    if (object.geometry) resources.add(object.geometry)
    for (const material of [object.material].flat()) {
      if (!material) continue
      resources.add(material)
      for (const value of Object.values(material)) {
        if (value?.isTexture) resources.add(value)
      }
    }
  })
  root.removeFromParent()
  for (const resource of resources) {
    resource.dispose()
    resource.image?.close?.()
  }
}

export async function loadModel(files) {
  const models = files.filter((file) => /\.(glb|gltf)$/i.test(file.name))
  if (models.length !== 1) throw Error('GLB または glTF を1つ選んでください。')
  const file = models[0]
  const data = await file.arrayBuffer()
  const manager = new LoadingManager()
  const urls = new Map()
  let missing = false
  manager.setURLModifier((url) => {
    if (/^(data|blob):/i.test(url)) return url
    const name = decodeURIComponent(url.split(/[?#]/)[0].split('/').pop())
    const matches = files.filter((candidate) => candidate.name === name)
    if (matches.length !== 1 || /^(?:[a-z]+:|\/\/)/i.test(url)) {
      missing = true
      throw Error('Missing local resource')
    }
    if (!urls.has(name)) urls.set(name, URL.createObjectURL(matches[0]))
    return urls.get(name)
  })
  manager.onError = () => {
    missing = true
  }
  let model
  try {
    const gltf = await new GLTFLoader(manager).parseAsync(data, '')
    model = gltf.scene
    if (missing) throw Error()
    const bounds = new Box3().setFromObject(model).getBoundingSphere(new Sphere())
    let pickable = false
    model.traverseVisible((object) => {
      if (object.isMesh) pickable = true
    })
    if (!pickable || !Number.isFinite(bounds.radius) || !bounds.radius) throw Error()
    const root = new Group()
    root.scale.setScalar(4 / bounds.radius)
    root.position.copy(bounds.center).multiplyScalar(-root.scale.x)
    root.add(model)
    const digest = await crypto.subtle?.digest('SHA-256', data)
    const key = digest ? Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('') : null
    return {
      targets: { model: root },
      root,
      fileName: file.name,
      title: file.name.replace(/\.[^.]+$/, '') || file.name,
      overview: {
        target: 'model',
        position: [7, 5, 12],
        focus: bounds.center.toArray(),
        title: '全体',
        caption: 'モデル上のラベルや目次を選ぶと、その場所の説明と視点が表示されます。',
      },
      storageKey: key ? 'three-story-controls.model.v1.' + key : undefined,
    }
  } catch {
    if (model) disposeModel(model)
    throw Error(
      missing
        ? '関連ファイルが不足しています。bin や画像もまとめて選択してください。'
        : 'モデルを開けません。メッシュを含む非圧縮の GLB / glTF を選んでください。',
    )
  } finally {
    for (const url of urls.values()) URL.revokeObjectURL(url)
  }
}
