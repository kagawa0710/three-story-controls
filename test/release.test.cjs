const test = require('node:test')
const assert = require('node:assert/strict')
const THREE = require('three')
const { CameraRig, Damper, createScrollStory, Easings, ScrollStoryControls } = require('..')

test('scroll stories and time-based damping remain available', () => {
  assert.equal(typeof createScrollStory, 'function')
  assert.equal(typeof ScrollStoryControls, 'function')
  assert.equal(Easings.linear(0.35), 0.35)
  const run = (step) => {
    const damper = new Damper({ values: { x: 0 }, dampingFactor: 2, useDeltaTime: true })
    damper.setTarget({ x: 1 })
    for (let time = 0; time <= 1000; time += step) damper.update(time)
    return damper.getCurrentValues().x
  }
  assert.ok(Math.abs(run(10) - run(20)) < 1e-12)
  assert.ok(Math.abs(run(10) - (1 - Math.exp(-2))) < 1e-12)
})

test('camera paths interpolate FOV and preserve the original clip for export', () => {
  const camera = new THREE.PerspectiveCamera()
  const rig = new CameraRig(camera, new THREE.Scene())
  const clip = new THREE.AnimationClip('path', 1, [
    new THREE.VectorKeyframeTrack('Translation.position', [0, 1], [0, 0, 0, 2, 0, 0]),
    new THREE.QuaternionKeyframeTrack('Rotation.quaternion', [0, 1], [0, 0, 0, 1, 0, 0, 0, 1]),
    new THREE.NumberKeyframeTrack('Fov.fov', [0, 1], [30, 60]),
  ])
  assert.equal(rig.hasAnimation, false)
  rig.setAnimationClip(clip)
  assert.equal(rig.hasAnimation, true)
  rig.setAnimationTime(0.5)
  assert.equal(camera.fov, 45)
  assert.equal(rig.getWorldCoordinates().position.x, 1)
  rig.setAnimationKeyframe(1)
  assert.equal(camera.fov, 60)
  assert.equal(clip.duration, 1)
  assert.equal(clip.tracks.length, 3)
})
