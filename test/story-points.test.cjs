const { test } = require('node:test')
const assert = require('node:assert/strict')
const { gsap } = require('gsap')
const { Group, PerspectiveCamera, Quaternion, Scene, Vector3 } = require('three')
const { CameraRig, StoryPointsControls } = require('..')

class Button extends EventTarget {
  style = {}
  attributes = new Map()
  setAttribute(key, value) {
    this.attributes.set(key, value)
  }
  removeAttribute(key) {
    this.attributes.delete(key)
  }
  click() {
    this.dispatchEvent(new Event('click'))
  }
}

function setup(options = {}) {
  const scene = new Scene()
  const camera = new PerspectiveCamera(90, 1, 0.1, 100)
  const rig = new CameraRig(camera, scene)
  const captionElement = { textContent: '' }
  const points = [0, 1, 2].map((i) => ({
    target: new Group(),
    element: new Button(),
    annotation: new Button(),
    position: new Vector3(0, i, 5),
    caption: '<b>Point ' + i + '</b>',
    duration: 0,
  }))
  scene.add(...points.map((p) => p.target))
  const controls = new StoryPointsControls(rig, points, { useKeyboard: false, captionElement, ...options })
  controls.enable()
  return { points, controls, captionElement, rig, scene, camera }
}

test('text, annotation and picked descendants select the same point', () => {
  const { controls, points, captionElement } = setup()
  const changes = []
  controls.addEventListener('change', ({ index, point }) => {
    assert.equal(point, points[index])
    changes.push(index)
  })
  points[0].element.click()
  assert.equal(captionElement.textContent, '<b>Point 0</b>')
  points[1].annotation.click()
  assert.equal(points[0].element.attributes.has('aria-current'), false)
  assert.equal(points[1].element.attributes.get('aria-current'), 'step')
  assert.equal(points[1].annotation.attributes.get('aria-current'), 'step')
  assert.equal(captionElement.textContent, '<b>Point 1</b>')
  points[2].caption = undefined
  const child = new Group()
  points[0].target.add(points[2].target)
  points[2].target.add(child)
  assert.equal(controls.goToObject(child), true)
  assert.equal(captionElement.textContent, '')
  assert.equal(controls.goToObject(new Group()), false)
  controls.goToPOI(2)
  assert.deepEqual(changes, [0, 1, 2])
})

test('camera aims at the world origin of a nested target on each visit', () => {
  const { controls, points, camera, scene } = setup()
  const parent = new Group()
  parent.rotation.y = Math.PI / 2
  const target = points[0].target
  parent.add(target)
  scene.add(parent)
  for (const x of [-1, 2]) {
    parent.position.x = x
    target.position.z = 1
    controls.goToPOI(0)
    const expected = new Vector3(x + 1, 0, -5).normalize()
    assert.ok(camera.getWorldDirection(new Vector3()).distanceTo(expected) < 1e-6)
  }
})

test('projects a local anchor, follows transforms and hides clipped or invisible targets', () => {
  const { controls, points, camera, scene } = setup()
  const point = points[0]
  const pin = point.annotation
  point.anchor = new Vector3(1, 0, 0)
  const parent = new Group()
  parent.add(point.target)
  scene.add(parent)
  controls.goToPOI(0)
  controls.update()
  assert.equal(pin.hidden, false)
  assert.ok(Math.abs(parseFloat(pin.style.left) - 60) < 1e-6)
  parent.scale.setScalar(2)
  parent.position.y = 1
  camera.aspect = 2
  camera.updateProjectionMatrix()
  controls.update()
  assert.ok(Math.abs(parseFloat(pin.style.left) - 60) < 1e-6)
  assert.ok(Math.abs(parseFloat(pin.style.top) - 40) < 1e-6)
  for (const position of [
    [50, 0, 0],
    [0, 0, 10],
    [0, 0, -120],
    [0, 0, 4.99],
  ]) {
    parent.position.set(...position)
    controls.update()
    assert.equal(pin.hidden, true)
  }
  parent.position.set(0, 0, 0)
  parent.visible = false
  controls.update()
  assert.equal(pin.hidden, true)
  parent.visible = true
  controls.update()
  assert.equal(pin.hidden, false)
})

test('rapid navigation redirects the flight without changing the starting pose', () => {
  const { controls, points, rig, captionElement } = setup({ cycle: true })
  controls.goToPOI(0)
  for (const point of points) point.duration = 1
  const flight = () => gsap.globalTimeline.getChildren().find((tween) => 'slerpAmt' in tween.vars)
  controls.nextPOI()
  flight().progress(0.5)
  const pose = rig.getWorldCoordinates()
  controls.nextPOI()
  assert.ok(rig.getWorldCoordinates().position.distanceTo(pose.position) < 1e-6)
  assert.ok(rig.getWorldCoordinates().quaternion.angleTo(pose.quaternion) < 1e-6)
  controls.nextPOI()
  controls.prevPOI()
  assert.equal(captionElement.textContent, points[2].caption)
  flight().progress(1)
  assert.equal(flight(), undefined)
  assert.equal(controls.getCurrentIndex(), 2)
  assert.equal(rig.isMoving(), false)
  assert.ok(rig.getWorldCoordinates().position.distanceTo(points[2].position) < 1e-6)
})

test('disable removes both click bindings and hides labels until re-enabled', () => {
  const { controls, points } = setup()
  controls.goToPOI(0)
  controls.disable()
  points[1].element.click()
  points[2].annotation.click()
  controls.update()
  assert.ok(points.every(({ annotation }) => annotation.hidden))
  assert.equal(controls.getCurrentIndex(), 0)
  controls.enable()
  controls.update()
  assert.equal(points[1].annotation.hidden, false)
  points[1].annotation.click()
  assert.equal(controls.getCurrentIndex(), 1)
})

test('fixed quaternion points, exit events and empty stories still work', () => {
  const { rig } = setup()
  const controls = new StoryPointsControls(rig, [], { useKeyboard: false, cycle: true })
  controls.nextPOI()
  controls.prevPOI()
  assert.throws(() => controls.goToPOI(0), RangeError)
  const point = { quaternion: new Quaternion(), position: new Vector3(1, 2, 3), duration: 0 }
  const story = new StoryPointsControls(rig, [point], { useKeyboard: false })
  const exits = []
  story.addEventListener('ExitPOIs', (event) => exits.push(event.exitFrom))
  story.enable()
  story.goToPOI(0)
  story.prevPOI()
  story.nextPOI()
  assert.deepEqual(exits, ['start', 'end'])
  assert.ok(rig.getWorldCoordinates().quaternion.equals(point.quaternion))
})

test('a world hit chooses the closest local anchor while the camera looks at an independent focus', () => {
  const { controls, points, camera } = setup()
  const target = points[0].target
  target.position.set(1, 1, 0)
  target.rotation.z = Math.PI / 2
  target.scale.set(2, 1, 1)
  const mesh = new Group()
  target.add(mesh)
  points[0].anchor = new Vector3(-1, 0, 0)
  points[1].target = target
  points[1].anchor = new Vector3(1, 0, 0)
  points[1].focus = new Vector3(0.5, 0, 0)
  assert.equal(controls.goToObject(mesh, new Vector3(1, 3, 0)), true)
  assert.equal(controls.getCurrentIndex(), 1)
  const expected = new Vector3(1, 1, -5).normalize()
  assert.ok(camera.getWorldDirection(new Vector3()).distanceTo(expected) < 1e-6)
  assert.deepEqual(points[1].anchor.toArray(), [1, 0, 0])
  controls.goToObject(mesh)
  assert.equal(controls.getCurrentIndex(), 0)
})
