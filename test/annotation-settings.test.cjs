const { test } = require('node:test')
const assert = require('node:assert/strict')
const { Group } = require('three')
const { parseAnnotations, serializeAnnotations: serialize } = require('..')
const settings = import('../examples/demos/story-points/settings.mjs')
const targets = { lamp: new Group(), house: new Group(), dock: new Group() }
const parseSettings = (json) => parseAnnotations(json, targets)

test('annotation JSON preserves placement, order and presentation across a round trip', async () => {
  const { defaults } = await settings
  const moved = { ...defaults[1], focus: [1, 2, 3], visible: false, side: 'left', color: 'rose', title: '灯台守の家' }
  const data = serialize([moved, defaults[0]])
  assert.equal(serialize(parseSettings(data)), data)
  assert.deepEqual(parseSettings(serialize([])), [])
})

test('rejects malformed annotation files before import', async () => {
  const { defaults } = await settings
  for (const patch of [
    { title: ' ' },
    { anchor: [1, 2] },
    { position: ['0', 1, 2] },
    { focus: null },
    { target: 'constructor' },
    { side: 'up' },
    { color: '__proto__' },
    { visible: 'false' },
  ]) {
    assert.throws(() => parseSettings(serialize([{ ...defaults[0], ...patch }])))
  }
  assert.throws(() => parseSettings('{"version":0,"points":[]}'))
  assert.throws(() => parseSettings(serialize(Array(21).fill(defaults[0]))))
})
