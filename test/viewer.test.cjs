const { test } = require('node:test')
const assert = require('node:assert/strict')
const { Group } = require('three')

test('viewer export preserves camera and model placement without embedding executable captions', async () => {
  const { generateViewer } = await import('../examples/demos/story-points/viewer.mjs')
  const root = new Group()
  root.scale.setScalar(4)
  root.position.set(-2, 3, 8)
  const title = '海岸 #1'
  const story = {
    title,
    root,
    fileName: title + '.glb',
    overview: { target: 'model', title, caption: '', position: [7, 5, 12] },
  }
  const points = [
    {
      title,
      caption: '</script><script>window.injected = true</script>',
      target: 'model',
      anchor: [1, 1, 1],
      focus: [0.5, 0.75, 0.25],
      position: [4, 1, -3],
      color: 'amber',
      side: 'left',
      visible: true,
    },
  ]
  const html = await generateViewer(story, points)
  assert.equal(html.match(/<\/script>/g).length, 2)
  assert.ok(html.includes(encodeURIComponent(story.fileName)))
  assert.ok(html.includes('model.scale.setScalar(4)'))
  assert.deepEqual(JSON.parse(html.match(/model.position.fromArray\(([^)]+)\)/)[1]), root.position.toArray())
  assert.deepEqual(JSON.parse(html.match(/const story = (.+?)\ndocument.title/s)[1]).points, points)
  assert.ok(html.includes('readOnly: true'))
})
