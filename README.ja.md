
<div align="center">
  <h1>Three Story Controls</h1>
  <h2>インタラクティブな 3D ストーリーを作成するための Three.js カメラツールキット</h2>
  <p>
    • 柔軟なカメラリグ API <br>
    • カメラアニメーション設計用のビジュアルツール <br>
    • カメラ制御スキームのコレクション <br>
    • カスタム制御スキーム用のスムーズな入力をカメラアクションに接続するヘルパーコンポーネント
    <br><br>
  </p>
  <img alt="License" src="https://img.shields.io/badge/License-Apache%202.0-yellow.svg" />
  <br/><br/>
    <a href="#デモ">デモ</a> &mdash;
    <a href="#使い方">使い方</a> &mdash;
    <a href="#インストール">インストール</a> &mdash;
    <a href="https://github.com/kagawa0710/three-story-controls/blob/dev/docs/three-story-controls.md">API ドキュメント</a> &mdash;
    <a href="#コントリビュート">コントリビュート</a> &mdash;
    <a href="README.md">English</a>
    <br><br>
    コンポーネント: <br>
    <a href="#camera-rig">Camera Rig</a> &mdash;
    <a href="#camera-helper">Camera Helper</a> &mdash;
    <a href="#コントロールスキーム">コントロールスキーム</a> &mdash;
    <a href="#入力アダプター">入力アダプター</a>
    <br>
    <a href="#独自のコントロールスキームを作成する">独自のコントロールスキームを作成する</a> <br><br>
    <em><strong>kagawa0710</strong> がメンテナンスするフォーク</em><br>
</div>


---

<br>

## デモ
* [FreeMovement コントロール](https://kagawa0710.github.io/three-story-controls/examples/demos/freemove): シーン内を自由に移動するファーストパーソンコントロール
* [Scroll + 3DOF コントロール](https://kagawa0710.github.io/three-story-controls/examples/demos/scroll-controls): ページをスクロールしてカメラアニメーションをスクラブ。マウス移動でカメラを少し回転
* [Story Points](https://kagawa0710.github.io/three-story-controls/examples/demos/story-points) — 灯台の3Dモデル、目次、アノテーションから同じ視点と説明を選択。
* [PathPoint コントロール](https://kagawa0710.github.io/three-story-controls/examples/demos/path-points): カメラアニメーションの特定フレーム間を遷移
* [Camera Helper](https://kagawa0710.github.io/three-story-controls/examples/demos/camera-helper): カメラアニメーションや注目点を作成し、コントロールスキームで使用できる形式でエクスポートするヘルパーツール

<br>

---

<br>

## 使い方

### 自分のモデルから閲覧ページを作る

[アノテーションエディターを開く](https://kagawa0710.github.io/three-story-controls/examples/demos/story-points/?edit=1) か、リポジトリで `npm run dev` を実行し、`/examples/demos/story-points/?edit=1` を開きます。

1. 「モデルを開く」またはドラッグ＆ドロップで、非圧縮の GLB か glTF を1つ選びます。外部の bin や画像があれば同時に選択してください。関連ファイルは同名のものを区別できません。モデルは端末内で処理します。
2. 「追加」を押してモデルをクリックし、ラベルと説明を入力します。ドラッグで回転、Shift＋ドラッグで移動、ホイールで拡大縮小できます。タッチ操作では2本指で移動と拡大縮小ができます。
3. 「視点を記録」で選択中のラベルに構図を記録します。目のアイコンで構図を呼び出し、「プレビュー」で確認します。「保存して表示」でラベルと視点をこのブラウザに保存します。再訪時は同じモデルを開き直してください。
4. 「コード生成」で現在の編集内容を含むHTMLをコピーまたはダウンロードできます。HTMLと同じ場所に元のモデルを配置し、関連ファイルの相対パスを保ってWebサーバーで開いてください。ライブラリはCDNから読み込みます。

この手順は開発版デモの機能です。書き出した閲覧ページは npm 版 2.1.0 で動きます。

### 自分の3Dモデルに設定画面を組み込む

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

「追加」を押して立方体をクリックし、ラベルと説明を入力します。「プレビュー」で視点を確認し、「保存して表示」でこのブラウザに保存します。CSS は同梱されています。

- 読み込んだモデルを使う場合は `model` をメッシュやグループに差し替え、全体が映るように `overview.position` をワールド座標で指定します。`anchor` と `focus` は対象のローカル座標です。`focusDistance` で新しく置くラベルとカメラの距離を変えられます。
- `storageKey` はモデルごとに分けてください。省略すると保存先はメモリのみです。保存時に `onSave(points)` で配列を受け取り、`serializeAnnotations(points)` で JSON にできます。
- 閲覧ページでは `storageKey` と `startEditing` を外し、`readOnly: true` と `points: parseAnnotations(json, targets)` を指定します。書き出し元と同じ対象キーを使ってください。上限は20件、名前は24文字、説明は240文字です。
- 表示中のカメラとキャンバスはエディターが管理します。モデルを動かしたら `editor.update()`、ページを離れる時は `editor.dispose()` を呼びます。Three.js のリソースは呼び出し側で破棄してください。

### キーボードでカメラを動かす

`FreeMovementControls` スキームの例です。カメラの移動は矢印キーまたはマウスホイール、回転はマウスのクリック＆ドラッグで制御します。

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

### アノテーションを画面で設定する

`npm run dev` で起動し、表示されたサーバーの `/examples/demos/story-points/?edit=1` を開きます。灯台の利用ページから「アノテーション設定」を選んでも開けます。

1. 「追加」を押し、3Dモデル上の場所を選びます。既存のラベルは直接選択できます。
2. ラベル名、説明文、アクセント色、左右の向き、表示の有無を指定します。矢印で目次の順番を変更できます。
3. 「プレビュー」で移動先と説明を確認して「保存して表示」を押します。設定は同じブラウザの同じオリジンに保存されます。
4. 別の環境には「書き出し」と「JSON 読込」で移せます。灯台用の設定ファイルと Camera Helper のカメラ経路ファイルは別形式です。

### モデルと文章を連動させる

同じシーンにある `lamp` と `house` を例に、各部位をボタンと説明文に結び付けます。`#lamp-pin` はキャンバスと同じ大きさのオーバーレイ（`position: relative` または `absolute`）内のボタンです。ボタンに `position: absolute; transform: translate(-50%, -50%)` を設定してください。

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
    caption: '灯室の周りには点検用の通路があります。',
  },
  {
    target: house,
    position: new Vector3(5, 4, 4),
    element: document.querySelector('#house-button'),
    caption: '家と灯台を石畳の道が結びます。',
  },
], { captionElement: document.querySelector('#caption') })

controls.enable()
controls.goToPOI(0)
renderer.setAnimationLoop(() => {
  controls.update()
  renderer.render(scene, camera)
})
```

- `position` はカメラのワールド座標です。選択時に `target` の原点を向きます。部位に寄るには、ローカル座標を `focus` に指定します。角度を固定する場合は `quaternion` を指定します。
- `anchor` は対象のローカル座標です。省略時は原点です。`update()` は画角外や非表示の対象のラベルを隠します。他のメッシュによる遮蔽は判定しません。
- Three.js の Raycaster で取得した交点を `controls.goToObject(hit.object, hit.point)` に渡すと、ヒットしたオブジェクトから親をたどって最初に見つけた対象を選択します。同じ対象に複数のラベルがある場合は交点に最も近いものを選びます。
- 選択時に `change` イベントで `index` と `point` が届きます。ボタンの `[aria-current="step"]` で選択中のスタイルを指定できます。説明欄は `aria-live="polite"` を推奨します。終了時に `controls.disable()` を呼びます。

[灯台デモのコード](examples/demos/story-points/script.js)で、クリック判定やスワイプの実装も確認できます。

<br>

---

<br>

## インストール

このライブラリは [three.js](https://threejs.org/) r155 以降と [gsap](https://greensock.com/gsap/) 3.6 以降に依存しており、別途インストールする必要があります。

### 1. ES Module
[`dist/three-story-controls.esm.min.js`](dist/three-story-controls.esm.min.js)をダウンロードするか、[CDN リンク](https://unpkg.com/@kagawa0710/three-story-controls@latest/dist/three-story-controls.esm.min.js)を使用し、`importmap` で依存関係をインポートします。完全な例は[こちら](examples/installation/es-module)を参照してください。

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
  <script src='index.js' type='module'></script>
  ```

  #### **`index.js`**
  ```javascript
  import { Scene, PerspectiveCamera } from 'three'
  import { ScrollControls } from 'three-story-controls'
  ```

### 2. NPM
Webpack / Parcel / Rollup などのビルドシステムを使用する場合は、[npm](https://www.npmjs.com/package/@kagawa0710/three-story-controls) からインストールしてください：
```
npm install three gsap @kagawa0710/three-story-controls
```
webpack の例は[こちら](examples/installation/webpack)を参照してください。

### 3. Script タグ
[`dist/three-story-controls.min.js`](dist/three-story-controls.min.js)をダウンロードするか、[CDN リンク](https://unpkg.com/@kagawa0710/three-story-controls@latest/dist/three-story-controls.min.js)を使用し、three.js と gsap と共に HTML ファイルに script タグでインクルードします。これによりグローバル変数 `ThreeStoryControls` が公開されます。詳細は[こちら](examples/installation/script-src)を参照してください：
  ```html
  <script src="https://unpkg.com/three@0.160.0/build/three.min.js"></script>
  <script src="https://unpkg.com/gsap@3.15.0/dist/gsap.min.js"></script>
  <script src='three-story-controls.min.js'></script>
  ```

<br>

---
<br><br>

# コンポーネント

## Camera Rig
ライブラリの中核コンポーネントは `CameraRig` です - 既存のカメラ変換を気にせずに pan / tilt / dolly などのカメラアクションを簡単に指定できる three.js カメラのラッパーです。

```javascript
const rig = new CameraRig(camera, scene)
rig.do(CameraAction.Pan, Math.PI / 6)
rig.do(CameraAction.Tilt, Math.PI / 12)
```

デフォルトの up 軸を `Y` に設定した場合、アクションは以下のようにマッピングされます：

| アクション    | 変換             |
| ----------- | --------------- |
| Pan         | `Y` 軸周りの回転   |
| Tilt        | `X` 軸周りの回転   |
| Roll        | `Z` 軸周りの回転   |
| Pedestal    | `Y` 軸上の移動    |
| Truck       | `X` 軸上の移動    |
| Dolly       | `Z` 軸上の移動    |

<br>

`CameraRig` には three.js の `AnimationClip` を提供して、事前定義されたレール上でアニメーション/制御することもできます。詳細は[こちら](docs/three-story-controls.camerarig.md)を参照してください。

---

## Camera Helper

`CameraHelper` ツールは任意のシーンで有効にして、カメラ位置を記録しカメラアニメーションパスを作成できます。データは JSON ファイルとしてエクスポートでき、様々なコントロールスキームで使用できます。詳細は[こちら](docs/three-story-controls.camerahelper.md)を参照してください。

![Camera Helper](camera-helper.gif)
---

## コントロールスキーム
ライブラリには 5 つのプリビルドコントロールスキームが付属しています：


| 名前 | 説明 |
| ---- | ---- |
| [FreeMovementControls](docs/three-story-controls.freemovementcontrols.md) | クリック＆ドラッグでカメラを上下左右に回転；WASD、矢印キー、マウスホイール/トラックパッドで前後左右に移動 |
| [ScrollControls](docs/three-story-controls.scrollcontrols.md) | DOM 要素をスクロールして `AnimationClip` で指定されたパスに沿ってカメラをスクラブ |
| [StoryPointsControls](docs/three-story-controls.storypointscontrols.md) | 指定されたポイント間でカメラを遷移 |
| [PathPointControls](docs/three-story-controls.pathpointscontrols.md) | `AnimationClip` で指定されたパスの特定フレームにカメラを遷移 |
| [ThreeDOFControls](docs/three-story-controls.threedofcontrols.md) | その場にいながらカメラを少し回転 - 他のコントロールスキームと併用することを想定 |


---

## 入力アダプター
アダプターは入力データをスムージングし、より扱いやすい形式に変換し、変換されたデータでイベントを発行する役割を担います。

| 名前 | 説明 |
| ---- | ---- |
| [PointerAdaptor](docs/three-story-controls.pointeradaptor.md) | ポインター移動、クリック＆ドラッグ、マルチタッチイベントを処理 |
| [KeyboardAdaptor](docs/three-story-controls.keyboardadaptor.md) | 指定されたキーのキーボードイベントを処理 |
| [ScrollAdaptor](docs/three-story-controls.scrolladaptor.md) | 指定された DOM 要素のスクロール距離計算を処理 |
| [SwipeAdaptor](docs/three-story-controls.swipeadaptor.md) | スワイプイベントを検出して処理 |
| [WheelAdaptor](docs/three-story-controls.wheeladaptor.md) | マウスホイールイベントを処理し、しきい値付きホイール移動を検出 |

---

## 独自のコントロールスキームを作成する
`Adaptor` と `CameraRig` を組み合わせて独自のコントロールスキームを構築できます。以下は TypeScript での大まかな実装です。例として既存の[コントロールスキーム](src/controlschemes)を参照してください。

```typescript
class MyCustomControls implements BaseControls {
  constructor(cameraRig) {
    this.rig = rig
    // 必要なアダプターを初期化
    this.keyboardAdaptor = new KeyboardAdaptor( /* props */ )
    this.pointerAdaptor = new PointerAdaptor( /* props */ )
    // このクラスインスタンスをイベントハンドラー関数にバインド（以下で実装）
    this.onKey = this.onKey.bind(this)
    this.onPointer = this.onPointer.bind(this)
  }


  // イベントを処理
  // アダプターはスムージングされた（および正規化された）値を発行し、必要に応じて処理できます
  // イベントシグネチャの詳細はアダプターのドキュメントを参照
  private onKey(event) {
    // Camera Rig に特定のアクションを指定された量で実行するよう指示
    this.cameraRig.do(CameraAction.Dolly, event.value.backward - event.value.forward)
  }

  private onPointer(event) {
    this.cameraRig.do(CameraAction.Pan, event.deltas.x)
  }

  // BaseControl メソッドを実装
  enable() {
    // アダプターを接続
    this.keyboardAdaptor.connect()
    this.pointerAdaptor.connect()
    this.keyboardAdaptor.addEventListener('update', this.onKey)
    this.pointerAdaptor.addEventListener('update', this.onPointer)
    this.enabled = true
  }

  // BaseControl メソッドを実装
  disable() {
    // 切断、イベントリスナーを削除、enabled を false に設定
  }

  // BaseControl メソッドを実装
  update(time: number): void {
    if (this.enabled) {
      this.keyboardAdaptor.update()
      this.pointerAdaptor.update(time)
    }
  }
}
```


---

## API とデモ
API ドキュメントは[こちら](docs/three-story-controls.md)、デモは[こちら](https://kagawa0710.github.io/three-story-controls/examples/demos/)で確認できます。デモのコードは [`examples/demos`](examples/demos) にあります。

---

## コントリビュート
コントリビューションを歓迎します！ローカルで開発するには、`npm install` を実行してから `npm run dev` を実行します。[demos](examples/demos) ディレクトリが監視され、`http://localhost:8080/examples/demos` で提供されます。変更をテストするための新しいページを追加できます（テストページは git で無視されるようにしてください）。

新しいコンポーネントを追加する場合は、例を作成し、[TSDoc](https://tsdoc.org/) 標準に従ってドキュメント化してください。ライブラリは [API Extractor](https://api-extractor.com/) を使用しており、[いくつかの追加](https://api-extractor.com/pages/tsdoc/doc_comment_syntax/)コメントタグが利用可能です。ドキュメントを抽出するには、`npm run docs` を実行します。

---

## クレジット

現在のメンテナーは **kagawa0710** です。原版は The New York Times R&D チームが開発しました。著作権表示と利用条件は [LICENSE](LICENSE) をご覧ください。
