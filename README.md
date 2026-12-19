
<div align="center">
  <h1>Three Story Controls</h1>
  <h2> A three.js camera toolkit for creating interactive 3d stories. </h2>
  <p>
    • Flexible camera rig API <br>
    • Visual tool for designing camera animations <br>
    • Collection of camera control schemes <br>
    • 3D Tiles demo integration with NASA-AMMOS 3DTilesRendererJS <br>
    • Helper components to wire smoothed inputs to camera actions for custom control schemes.
    <br><br>
  </p>
  <img alt="License" src="https://img.shields.io/badge/License-Apache%202.0-yellow.svg" />
  <br/><br/>
    <a href="#demos">Demos</a> &mdash;
    <a href="#usage">Usage</a> &mdash;
    <a href="#installation">Installation</a> &mdash;
    <a href="https://github.com/kagawa0710/three-story-controls/blob/dev/docs/three-story-controls.md">API Docs</a> &mdash;
    <a href="#contributing">Contributing</a> &mdash;
    <a href="README.ja.md">日本語</a>
    <br><br>
    Components: <br>
    <a href="#camera-rig">Camera Rig</a> &mdash;
    <a href="#camera-helper">Camera Helper</a> &mdash;
    <a href="#control-schemes">Control Schemes</a> &mdash;
    <a href="#input-adaptors">Input Adaptors</a>
    <br>
    <a href="#building-your-own-control-scheme">Building your own control scheme</a> <br><br>
    <em>Fork maintained by <strong>kagawa0710</strong></em><br>
</div>


---

<br>

## Demos
* [FreeMovement controls](https://kagawa0710.github.io/three-story-controls/examples/demos/freemove): First-person controls to move freely around the scene.
* [3D Tiles Streaming](https://kagawa0710.github.io/three-story-controls/examples/demos/3d-tiles): Stream a remote 3D Tiles tileset with NASA-AMMOS 3DTilesRendererJS and navigate it with FreeMovement controls.
* [Scroll + 3DOF controls](https://kagawa0710.github.io/three-story-controls/examples/demos/scroll-controls): Scroll through the page to scrub through a camera animation. Slightly rotate the camera with mouse movements.
* [Story Points](https://kagawa0710.github.io/three-story-controls/examples/demos/story-points) — Select a view and caption from a model, a chapter button or an annotation.
* [PathPoint controls](https://kagawa0710.github.io/three-story-controls/examples/demos/path-points): Transition between specific frames of a camera animation.
* [Camera Helper](https://kagawa0710.github.io/three-story-controls/examples/demos/camera-helper): Helper tool to create camera animations and/or points of interest that can be exported and used by the control schemes.

<br> 

---

<br>

## Usage

### Turn a local model into a viewer page

[Open the annotation editor](https://kagawa0710.github.io/three-story-controls/examples/demos/story-points/?edit=1) or run `npm run dev` and open `/examples/demos/story-points/?edit=1`.

1. Drop one uncompressed GLB or glTF file, including any external buffers and textures with unique filenames. The model stays in your browser.
2. Click **追加**, pick a surface and enter the label and caption. Drag to orbit, Shift-drag to pan and scroll to zoom. On touchscreens use two fingers to pan and pinch.
3. Select **視点を記録** to capture the current view for the selected label. Recall it with the eye button, preview with **プレビュー** and save with **保存して表示**. Reopen the same model to restore saved labels in this browser.
4. Use **コード生成** to copy or download the draft as HTML. Serve the page alongside the original model, preserving relative asset paths. The viewer loads its libraries from a CDN.

The development demo provides these authoring tools. Exported pages run on the published 2.1.0 viewer.

### Add the annotation editor to your model

```sh
npm install @kagawa0710/three-story-controls@2.1.0 three gsap
```

```html
<div id="story" style="height: 80vh"></div>
```

```js
import { Scene, PerspectiveCamera, WebGLRenderer, Mesh, BoxGeometry, MeshNormalMaterial } from 'three'
import { CameraRig, AnnotationEditor } from '@kagawa0710/three-story-controls'

const scene = new Scene()
const model = new Mesh(new BoxGeometry(), new MeshNormalMaterial())
scene.add(model)
const targets = { model }
const editor = new AnnotationEditor({
  container: document.getElementById('story'),
  rig: new CameraRig(new PerspectiveCamera(40, 1, 0.01, 100), scene),
  renderer: new WebGLRenderer({ antialias: true, alpha: true }),
  targets,
  overview: { target: 'model', position: [2, 1, 3], title: '全体', caption: 'モデルを選択' },
  storageKey: 'example.cube.v1',
  startEditing: true,
})
```

In the Japanese UI, click **追加** and pick a spot on the cube. Enter a title and caption, select **プレビュー** to check the view, then **保存して表示** to save it in this browser. Styles are bundled.

- Replace the cube with your mesh or group. Set the overview camera position in world space. The anchor and focus use target-local coordinates. Set `focusDistance` to control the camera distance for new labels.
- Choose a unique `storageKey` per model or omit it for in-memory edits. Use `onSave(points)` and `serializeAnnotations(points)` to export the saved points as JSON.
- For a public viewer, omit `storageKey` and `startEditing`. Set `readOnly: true` and `points: parseAnnotations(json, targets)` using the same target keys as the editor. Import both JSON helpers from the package. Limits are 20 labels, 24 characters per title and 240 per caption.
- The editor manages the camera and canvas. Call `editor.update()` after animating the model and `editor.dispose()` when unmounting. Your app owns the Three.js resources.

### Free movement

Here is an example of the `FreeMovementControls` scheme, where camera translation is controlled by arrow keys or the mouse wheel, and rotation by clicking and dragging the mouse.

```javascript
import { Scene, PerspectiveCamera, WebGLRenderer, GridHelper } from 'three'
import { CameraRig, FreeMovementControls } from '@kagawa0710/three-story-controls'

const scene = new Scene()
const camera = new PerspectiveCamera()
const renderer = new WebGLRenderer()
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const rig = new CameraRig(camera, scene)
const controls = new FreeMovementControls(rig)
controls.enable()

function render(t) {
  window.requestAnimationFrame(render)
  controls.update(t)
  renderer.render(scene, camera)
}

render()
```

### Edit lighthouse annotations

Run `npm run dev` and open `/examples/demos/story-points/?edit=1` on the local server. Select an existing label or press **追加** and pick a point on the model. Edit the name, caption, accent color, label direction, visibility and chapter order. Use **プレビュー** to preview the camera view and **保存して表示** to save in this browser for the current origin.

Use **書き出し** and **JSON 読込** to transfer lighthouse settings. Camera Helper uses a separate JSON format for camera paths.

### Link text to a 3D model

For a scene containing `lamp` and `house`, give each object a chapter button and a caption. Place the `#lamp-pin` button inside a positioned overlay matching the canvas bounds. Style the pin with `position: absolute; transform: translate(-50%, -50%)`.

```js
import { Vector3 } from 'three'
import { CameraRig, StoryPointsControls } from '@kagawa0710/three-story-controls'

const rig = new CameraRig(camera, scene)
const controls = new StoryPointsControls(rig, [
  {
    target: lamp,
    position: new Vector3(1, 6, 4),
    element: document.querySelector('#lamp-button'),
    annotation: document.querySelector('#lamp-pin'),
    anchor: new Vector3(0, 0.4, 0),
    caption: 'A maintenance walkway circles the lantern.',
  },
  {
    target: house,
    position: new Vector3(5, 4, 4),
    element: document.querySelector('#house-button'),
    caption: 'A stone path connects the house and the tower.',
  },
], { captionElement: document.querySelector('#caption') })

controls.enable()
controls.goToPOI(0)
renderer.setAnimationLoop(() => {
  controls.update()
  renderer.render(scene, camera)
})
```

- `position` is the camera's world position. The camera aims at the target’s origin by default. Set `focus` in local coordinates to aim at a detail. Pass a `quaternion` to override that orientation.
- `anchor` is local to the target and defaults to its origin. Each `update()` hides offscreen pins and pins on invisible objects. It does not test occlusion by other meshes.
- Pass a Three.js Raycaster hit to `controls.goToObject(hit.object, hit.point)` to select the nearest registered object up the parent chain, starting with the hit itself. Passing the world hit point selects the closest anchor when several points share that object.
- Listen for `change` to receive the selected `index` and `point`. Style selected buttons with `[aria-current="step"]`. Use `aria-live="polite"` on the caption container. Call `controls.disable()` on teardown.

See the [lighthouse example](examples/demos/story-points/script.js) for picking and swipe navigation.

<br>

---

<br>

## Installation

The library depends on [three.js](https://threejs.org/) `0.155` or later and
[gsap](https://greensock.com/gsap/) `3.6` or later, which need to be installed
separately.

### 1. ES Module
Download [`dist/three-story-controls.esm.min.js`](dist/three-story-controls.esm.min.js)
or use the CDN build from
[`@kagawa0710/three-story-controls`](https://unpkg.com/@kagawa0710/three-story-controls@latest/dist/three-story-controls.esm.min.js).
See [here](examples/installation/es-module) for a full example. The
[demos](examples/demos) also use this method of installation:
  
  #### **`index.html`**
  ```html
  <script type="importmap">
  {
    "imports": {
      "three": "https://unpkg.com/three@0.185.1/build/three.module.js",
      "gsap": "https://unpkg.com/gsap@3.15.0/index.js",
      "three-story-controls" : "./three-story-controls.esm.min.js"
    }
  }
  </script>
  <script src="index.js" type="module"></script>
  ```

  #### **`index.js`**
  ```javascript
  import { Scene, PerspectiveCamera } from 'three'
  import { ScrollControls } from 'three-story-controls'
  ```

### 2. NPM
If you use a build system such as Webpack / Parcel / Rollup etc, you can also
install the library along with three.js and gsap from
[npm](https://www.npmjs.com/package/@kagawa0710/three-story-controls):
```
npm install -s three gsap @kagawa0710/three-story-controls
```
See [here](examples/installation/webpack) for a webpack example.

### 3. Script tag
Download [`dist/three-story-controls.min.js`](dist/three-story-controls.min.js)
or use the CDN build from
[`@kagawa0710/three-story-controls`](https://unpkg.com/@kagawa0710/three-story-controls@latest/dist/three-story-controls.min.js)
and include it in your HTML file with a script tag, along with three.js and
gsap. This will expose a global variable `ThreeStoryControls`. See
[here](examples/installation/script-src) for more:
  ```html
  <script src="https://unpkg.com/three@0.160.0/build/three.min.js"></script>
  <script src="https://unpkg.com/gsap@3.15.0/dist/gsap.min.js"></script>
  <script src='three-story-controls.min.js'></script>
  ```

<br>

---
<br><br>
# Components

## Camera Rig
The core component of the library is the `CameraRig` - a wrapper around three.js camera that makes it easier to specify camera actions such as pan / tilt / dolly etc. without worrying about the existing camera transform. 

```javascript
const rig = new CameraRig(camera, scene)
rig.do(CameraAction.Pan, Math.PI / 6)
rig.do(CameraAction.Tilt, Math.PI / 12)
```

With the default up axis set to `Y`, the actions map like so:

| Action      | Transform         |
| ------      | ---------         |
| Pan         | Rotate around `Y` |
| Tilt        | Rotate around `X` |
| Roll        | Rotate around `Z` |
| Pedestal    | Translate on `Y`  |
| Truck       | Translate on `X`  |
| Dolly       | Translate on `Z`  |

<br>

The `CameraRig` can also be provided with a three.js `AnimationClip` to animate/control it on a predefined rail. See [here](docs/three-story-controls.camerarig.md) for more.

---

## Camera Helper

The `CameraHelper` tool can be enabled on any scene to allow one to record camera positions and create a camera animation path. The data can be exported as a JSON file, which can then be used in various control schemes. See [here](docs/three-story-controls.camerahelper.md) for more.

![Camera Helper](camera-helper.gif)
---

## Control schemes
The library comes with 5 pre-built control schemes:


| Name | Description |
| ---- | ----------- |
| [FreeMovementControls](docs/three-story-controls.freemovementcontrols.md) |  Click-and-drag to rotate the camera up/down/left/right; and WASD, Arrow keys, mouse wheel/trackpad to move forwards/backwards and side-to-side |
| [ScrollControls](docs/three-story-controls.scrollcontrols.md) |  Scrub the camera along a path specified by an `AnimationClip` by scrolling through a DOM element |
| [StoryPointsControls](docs/three-story-controls.storypointscontrols.md) | Transition the camera between specified points |
| [PathPointControls](docs/three-story-controls.pathpointscontrols.md) | Transition the camera to specific frames of a path specified by an `AnimationClip` |
| [ThreeDOFControls](docs/three-story-controls.threedofcontrols.md) | Rotate the camera slightly while staying in place - intended to be used alongside the other control schemes. |      


---

## Input Adaptors
Adaptors are responsible for smoothing and transforming input data into something more digestable, and emit events with this transformed data. 

| Name | Description |
| ---- | ----------- |
| [PointerAdaptor](docs/three-story-controls.pointeradaptor.md) | Handles pointer movements, click and drag, and multi-touch events  |
| [KeyboardAdaptor](docs/three-story-controls.keyboardadaptor.md) | Handles keyboard event for specified keys |
| [ScrollAdaptor](docs/three-story-controls.scrolladaptor.md) | Handles calculation for scroll distance for a specified DOM element  |
| [SwipeAdaptor](docs/three-story-controls.swipeadaptor.md) | Detects and handles swipe events |
| [WheelAdaptor](docs/three-story-controls.wheeladaptor.md) | Handles mouse wheel events and detects thresholded wheel movement | 

---

## Building your own control scheme
You could build your own control schemes using a combination of `Adaptor`s and the `CameraRig`. Here is a rough implementation in TypeScript, see the existing [control schemes](src/controlschemes) for examples.

```typescript
class MyCustomControls implements BaseControls {
  constructor(cameraRig) {
    this.rig = rig
    // Initialize required adaptors
    this.keyboardAdaptor = new KeyboardAdaptor( /* props */ )
    this.pointerAdaptor = new PointerAdaptor( /* props */ )
    // Bind this class instance to the event handler functions (implemented below)
    this.onKey = this.onKey.bind(this)
    this.onPointer = this.onPointer.bind(this)
  }


  // Handle events
  // Adaptors emit smoothed (and normalized) values that can be processed as needed
  // See adaptor docs for details on the event signatures  
  private onKey(event) {
    // Tell the Camera Rig to do a specific action, by a given amount
    this.cameraRig.do(CameraAction.Dolly, event.value.backward - event.value.forward)
  }

  private onPointer(event) {
    this.cameraRig.do(CameraAction.Pan, event.deltas.x)
  }

  // Implement BaseControl method
  enable() {
    // Connect the adaptors
    this.keyboardAdaptor.connect()
    this.pointerAdaptor.connect()
    this.keyboardAdaptor.addEventListener('update', this.onKey)
    this.pointerAdaptor.addEventListener('update', this.onPointer)
    this.enabled = true
  }

  // Implement BaseControl method
  disable() {
    // Disconnect, remove event listeners, set enabled to false
  }

  // Implement BaseControl method
  update(time: number): void {
    if (this.enabled) {
      this.keyboardAdaptor.update()
      this.pointerAdaptor.update(time)
    }
  }
}
```


---

## API and demos
API documentation lives [here](docs/three-story-controls.md), and demos can be
viewed [here](https://kagawa0710.github.io/three-story-controls/examples/demos/).
Code for the demos lives in [`examples/demos`](examples/demos).

---

## Contributing
Contributions are welcome. To develop locally, run `npm install` and then
`npm run dev`. The [demos](examples/demos) directory will be watched and served
at `http://localhost:8080/examples/demos`, where you can add a new page to test
out changes.

If you add a new component, be sure to create an example and document it following the [TSDoc](https://tsdoc.org/) standard. The library uses [API Extractor](https://api-extractor.com/), which has [some additional](https://api-extractor.com/pages/tsdoc/doc_comment_syntax/) comment tags available. To extract the documentation, run `npm run docs`. 

---

## Credits

Maintained by **kagawa0710**. The original Three Story Controls was developed by The New York Times R&D team. See [LICENSE](LICENSE) for attribution and license terms.
