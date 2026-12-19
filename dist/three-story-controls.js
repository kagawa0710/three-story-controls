(function (global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports, require('three'), require('gsap')) :
    typeof define === 'function' && define.amd ? define(['exports', 'three', 'gsap'], factory) :
    (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.ThreeStoryControls = {}, global.THREE, global.gsap));
})(this, (function (exports, three, gsap) { 'use strict';

    function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

    var gsap__default = /*#__PURE__*/_interopDefault(gsap);

    /**
     * Damper uses damping for a given collection of values.
     * On every call to update, the damper will approach a given set of target values.
     *
     * When `useDeltaTime` is enabled, the damper uses exponential decay with delta-time
     * compensation for frame-rate independent behaviour:
     * `value += delta * (1 - exp(-speed * dt))`
     *
     * @example
     * ```js
     * const damper = new Damper({
     *  values: {x: 0, y: 0},
     *  dampingFactor: 8,
     *  useDeltaTime: true,
     * })
     *
     * damper.setTarget({ x: 1, y: 100 })
     * damper.update() // would generally be called in an animation loop
     * const values = damper.getCurrentValues()
     * ```
     */
    class Damper {
        constructor(props) {
            var _a;
            this.epsilon = 0.001;
            this.values = {};
            this.targetValues = {};
            this.deltaValues = {};
            this.lastTime = null;
            Object.assign(this.values, props.values);
            Object.assign(this.targetValues, props.values);
            this.deltaValues = {};
            for (const key in this.values) {
                this.deltaValues[key] = 0;
            }
            this.dampingFactor = props.dampingFactor;
            if (props.epsilon)
                this.epsilon = props.epsilon;
            this.useDeltaTime = (_a = props.useDeltaTime) !== null && _a !== void 0 ? _a : false;
            this.hasReached = true;
        }
        /**
         * Update the damper, should generally be called on every frame.
         * When `useDeltaTime` is enabled, pass the current timestamp (from requestAnimationFrame or performance.now()).
         * @param time - Current timestamp in milliseconds (required when useDeltaTime is true)
         */
        update(time) {
            let factor;
            if (this.useDeltaTime) {
                const now = time !== null && time !== void 0 ? time : performance.now();
                if (this.lastTime === null) {
                    this.lastTime = now;
                    return;
                }
                const dt = (now - this.lastTime) / 1000;
                this.lastTime = now;
                factor = 1 - Math.exp(-this.dampingFactor * dt);
            }
            else {
                factor = this.dampingFactor;
            }
            const deltas = {};
            let approached = true;
            for (const key in this.values) {
                deltas[key] = this.targetValues[key] - this.values[key];
                approached = approached && Math.abs(deltas[key]) < this.epsilon;
            }
            if (approached) {
                for (const key in this.values) {
                    this.deltaValues[key] = deltas[key];
                    this.values[key] = this.targetValues[key];
                }
                this.hasReached = true;
            }
            else {
                for (const key in this.values) {
                    this.deltaValues[key] = factor * deltas[key];
                    this.values[key] += this.deltaValues[key];
                }
            }
        }
        /**
         * Set the target values the damper needs to approach
         * @param target DamperValues the damper needs to approach
         */
        setTarget(target) {
            for (const key in target) {
                this.targetValues[key] = target[key];
            }
            this.hasReached = false;
        }
        /**
         * Increment/Decrement a specifc damper target value
         * @param key The key of the value to modify
         * @param value The amount to modify the target by
         */
        addToTarget(key, value) {
            this.targetValues[key] += value;
            this.hasReached = false;
        }
        /**
         * Reset all damper values to the fiven number
         * @param value Number to reset all damper values to
         */
        resetAll(value) {
            for (const key in this.values) {
                this.targetValues[key] = value;
                this.values[key] = value;
                this.deltaValues[key] = 0;
            }
            this.hasReached = true;
            this.lastTime = null;
        }
        /**
         * Reset damper values as described by the given DamperValues object
         * @param values DamperValues object to reset the damper to
         */
        resetData(values) {
            for (const key in values) {
                this.targetValues[key] = values[key];
                this.values[key] = values[key];
                this.deltaValues[key] = 0;
            }
            this.hasReached = true;
            this.lastTime = null;
        }
        /**
         * Get the current values
         * @returns DamperValues object with the current values of the damper
         */
        getCurrentValues() {
            return Object.assign({}, this.values);
        }
        /**
         * Get the change in values since the last update call
         * @returns DamperValues object with the amount the values changed since the last `update()` call
         */
        getDeltaValues() {
            return Object.assign({}, this.deltaValues);
        }
        /**
         * Whether the damper has reached its target
         * @returns Whether the damper has reached its target (within permissible error range)
         */
        reachedTarget() {
            return this.hasReached;
        }
    }

    /**
     * Enum of camera actions used to control a {@link three-story-controls#CameraRig}
     */
    exports.CameraAction = void 0;
    (function (CameraAction) {
        CameraAction["Pan"] = "Pan";
        CameraAction["Tilt"] = "Tilt";
        CameraAction["Roll"] = "Roll";
        CameraAction["Truck"] = "Truck";
        CameraAction["Pedestal"] = "Pedestal";
        CameraAction["Dolly"] = "Dolly";
        CameraAction["Zoom"] = "Zoom";
    })(exports.CameraAction || (exports.CameraAction = {}));
    /**
     * Enum of {@link three-story-controls#CameraRig} parts
     */
    exports.RigComponent = void 0;
    (function (RigComponent) {
        RigComponent["Body"] = "body";
        RigComponent["Head"] = "head";
        RigComponent["Eyes"] = "eyes";
    })(exports.RigComponent || (exports.RigComponent = {}));
    /**
     * Enum of axes
     */
    exports.Axis = void 0;
    (function (Axis) {
        Axis["X"] = "x";
        Axis["Y"] = "y";
        Axis["Z"] = "z";
    })(exports.Axis || (exports.Axis = {}));
    const AxisVector = {
        [exports.Axis.X]: new three.Vector3(1, 0, 0),
        [exports.Axis.Y]: new three.Vector3(0, 1, 0),
        [exports.Axis.Z]: new three.Vector3(0, 0, 1),
    };
    const ActionMappingByUpAxis = {
        [exports.Axis.X]: {
            [exports.CameraAction.Pan]: exports.Axis.X,
            [exports.CameraAction.Tilt]: exports.Axis.Z,
            [exports.CameraAction.Roll]: exports.Axis.Y,
        },
        [exports.Axis.Y]: {
            [exports.CameraAction.Pan]: exports.Axis.Y,
            [exports.CameraAction.Tilt]: exports.Axis.X,
            [exports.CameraAction.Roll]: exports.Axis.Z,
        },
        [exports.Axis.Z]: {
            [exports.CameraAction.Pan]: exports.Axis.Z,
            [exports.CameraAction.Tilt]: exports.Axis.Y,
            [exports.CameraAction.Roll]: exports.Axis.X,
        },
    };
    /**
     * The CameraRig holds the camera, and can respond to {@link three-story-controls#CameraAction}s such as Pan/Tilt/Dolly etc. It can also be controlled along a given path (in the form of an `AnimationClip`), or tweened to specified points.
     *
     * @remarks
     * The rig is constructed of three objects, analagous to a body, head and eyes. The camera is nested in the eyes and is never transformed directly.
     *
     * Instead of specifying the axis to rotate/translate the camera, {@link three-story-controls#CameraAction}s are used. The rotation order of actions is always `Pan` then `Tilt` then `Roll`.
     * The mapping of these actions to axes depends on the up axis, which defaults to `Y` (but can be changed with the {@link CameraRig.setUpAxis | setUpAxis() method}):
     *
     * * `CameraAction.Pan` rotates around the `Y` axis
     *
     * * `CameraAction.Tilt` rotates around the `X` axis
     *
     * * `CameraAction.Roll` rotates around the `Z` axis
     *
     * * `CameraAction.Dolly` translates on the `Z` axis
     *
     * * `CameraAction.Truck` translates on the `X` axis
     *
     * * `CameraAction.Pedestal` translates on the `Y` axis
     *
     * Translations will be applied to the 'body' of the rig, and rotations to the 'eyes'. If an animation clip is provided, or the camera is tweened to a specific location,
     * the rotations will be applied to the 'head', thus leaving the 'eyes' free to 'look around' from this base position.
     *
     * Additionally, the default setup assumes that the rig will move forward/backward (`Dolly`) in the direction the camera is panned to.
     * This can be configured through {@link CameraRig.translateAlong | translateAlong property}.
     * It can also be overwritten by providing the component name to the {@link CameraRig.do | do() method}, see {@link https://github.com/kagawa0710/three-story-controls/blob/dev/src/controlschemes/ThreeDOFControls.ts | ThreeDOFControls implementation} for an example.
     *
     * To move the rig along a specified path, use the {@link CameraRig.setAnimationClip | setAnimationClip() method},
     *  and set the names for the `Translation` and `Rotation` objects to match those of the clip. The clip should have a `VectorKeyframeTrack` for the outer position/translation object,
     *  and a `QuaternionKeyframeTrack` for the inner orientation/rotation object.
     *
     * See {@link three-story-controls#CameraMoveStartEvent}, {@link three-story-controls#CameraMoveUpdateEvent} and {@link three-story-controls#CameraMoveEndEvent} for emitted event signatures.
     */
    class CameraRig extends three.EventDispatcher {
        get hasAnimation() {
            return this._hasAnimation;
        }
        // Constructor
        constructor(camera, scene) {
            super();
            this.inTransit = false;
            this.flight = null;
            this.upAxis = exports.Axis.Y;
            this.actionAxes = ActionMappingByUpAxis[this.upAxis];
            this._hasAnimation = false;
            this.fovTrack = null;
            this.animationTranslationObjectName = 'Translation';
            this.animationRotationObjectName = 'Rotation';
            this.translateAlong = {
                [exports.CameraAction.Tilt]: false,
                [exports.CameraAction.Pan]: true,
                [exports.CameraAction.Roll]: false,
            };
            this.camera = camera;
            this.scene = scene;
            this.body = new three.Object3D();
            this.head = new three.Object3D();
            this.eyes = new three.Object3D();
            this.head.name = this.animationRotationObjectName;
            this.body.name = this.animationTranslationObjectName;
            this.body.rotation.order = this.getRotationOrder();
            this.head.rotation.order = this.getRotationOrder();
            this.eyes.rotation.order = this.getRotationOrder();
            this.scene.add(this.body.add(this.head.add(this.eyes.add(this.camera))));
            this.cameraIsInRig = true;
            this.unpackTransform();
        }
        /**
         * Get the axis for a given action
         * @param action
         * @returns x | y | z
         */
        getAxisFor(action) {
            return this.actionAxes[action];
        }
        /**
         * Get the axis' vector for a given action
         * @param action
         * @returns Normalized vector for the axis
         */
        getAxisVectorFor(action) {
            return AxisVector[this.actionAxes[action]];
        }
        /**
         * Main method for controlling the camera
         * @param action - Action to perform
         * @param amount - Amount to move/rotate/etc
         * @param rigComponent - Override the default component to perform the action on
         */
        do(action, amount, rigComponent) {
            const targetComponent = this[rigComponent];
            switch (action) {
                case exports.CameraAction.Pan:
                case exports.CameraAction.Tilt:
                case exports.CameraAction.Roll: {
                    const axis = this.getAxisVectorFor(action);
                    if (targetComponent) {
                        targetComponent.rotateOnAxis(axis, amount);
                    }
                    else if (this.translateAlong[action]) {
                        this.body.rotateOnAxis(axis, amount);
                    }
                    else {
                        this.eyes.rotateOnAxis(axis, amount);
                    }
                    break;
                }
                case exports.CameraAction.Truck: {
                    const axis = this.getAxisVectorFor(exports.CameraAction.Tilt);
                    const component = targetComponent || this.body;
                    component.translateOnAxis(axis, amount);
                    break;
                }
                case exports.CameraAction.Pedestal: {
                    const axis = this.getAxisVectorFor(exports.CameraAction.Pan);
                    const component = targetComponent || this.body;
                    component.translateOnAxis(axis, amount);
                    break;
                }
                case exports.CameraAction.Dolly: {
                    const axis = this.getAxisVectorFor(exports.CameraAction.Roll);
                    const component = targetComponent || this.body;
                    component.translateOnAxis(axis, amount);
                    break;
                }
                case exports.CameraAction.Zoom: {
                    if (this.camera instanceof three.PerspectiveCamera) {
                        this.camera.fov = amount;
                        this.camera.updateProjectionMatrix();
                    }
                    break;
                }
            }
        }
        /**
         * Get world position and orientation of the camera
         */
        getWorldCoordinates() {
            const position = new three.Vector3();
            this.camera.getWorldPosition(position);
            const quaternion = new three.Quaternion();
            this.camera.getWorldQuaternion(quaternion);
            return { position, quaternion };
        }
        /**
         * Sets world coordinates for the camera, and configures rig component transforms accordingly.
         * @param param0
         */
        setWorldCoordinates({ position, quaternion }) {
            const currentRotation = new three.Euler().setFromQuaternion(quaternion, this.getRotationOrder());
            const actions = [exports.CameraAction.Pan, exports.CameraAction.Tilt, exports.CameraAction.Roll];
            this.eyes.position.set(0, 0, 0);
            this.eyes.rotation.set(0, 0, 0);
            this.head.position.set(0, 0, 0);
            this.head.rotation.set(0, 0, 0);
            this.body.position.copy(position);
            actions.forEach((action) => {
                const axis = this.getAxisFor(action);
                if (this.translateAlong[action]) {
                    this.body.rotation[axis] = currentRotation[axis];
                }
                else {
                    this.eyes.rotation[axis] = currentRotation[axis];
                }
            });
            this.camera.rotation.set(0, 0, 0);
            this.camera.position.set(0, 0, 0);
        }
        /**
         * Packs transfrom into the body and head, and 0s out transforms of the eyes. Useful for preparing the
         * rig for control through an animation clip.
         */
        packTransform() {
            const { position, quaternion } = this.getWorldCoordinates();
            this.body.position.copy(position);
            this.body.rotation.set(0, 0, 0);
            this.head.quaternion.copy(quaternion);
            this.head.position.set(0, 0, 0);
            this.eyes.position.set(0, 0, 0);
            this.eyes.rotation.set(0, 0, 0);
        }
        /**
         * Unpacks the current camera world coordinates and distributes transforms
         * across the rig componenets.
         */
        unpackTransform() {
            const { position, quaternion } = this.getWorldCoordinates();
            this.setWorldCoordinates({ position, quaternion });
        }
        /**
         * Disassemble the camera from the rig and attach it to the scene.
         */
        disassemble() {
            if (this.cameraIsInRig) {
                this.scene.attach(this.camera);
                this.cameraIsInRig = false;
            }
        }
        /**
         * Place the camera back in the rig
         */
        assemble() {
            if (!this.cameraIsInRig) {
                this.eyes.attach(this.camera);
                this.unpackTransform();
                this.cameraIsInRig = true;
            }
        }
        /**
         * Get the rotation order as a string compatible with what three.js uses
         */
        getRotationOrder() {
            return Object.values(this.actionAxes).join('').toUpperCase();
        }
        /**
         * Whether the camera is currently attached to the rig
         */
        isInRig() {
            return this.cameraIsInRig;
        }
        /**
         * If the camera is in the middle of a transition
         */
        isMoving() {
            return this.inTransit;
        }
        /**
         * Set the up axis for the camera
         * @param axis - New Up axis
         */
        setUpAxis(axis) {
            this.upAxis = axis;
            this.actionAxes = ActionMappingByUpAxis[this.upAxis];
            this.body.rotation.order = this.getRotationOrder();
        }
        /**
         * Set an animation clip for the rig
         * @param {AnimationClip} clip - AnimationClip containing a VectorKeyFrameTrack for position and a QuaternionKeyFrameTrack for rotation
         * @param {string} translationObjectName - Name of translation object
         * @param {string} rotationObjectName -  Name of rotation object
         */
        setAnimationClip(clip, translationObjectName, rotationObjectName) {
            this.animationClip = clip.clone();
            if (translationObjectName)
                this.animationTranslationObjectName = translationObjectName;
            if (rotationObjectName)
                this.animationRotationObjectName = rotationObjectName;
            this._hasAnimation = true;
            const fovTrackIndex = this.animationClip.tracks.findIndex((t) => t.name === 'Fov.fov');
            if (fovTrackIndex !== -1) {
                this.fovTrack = this.animationClip.tracks[fovTrackIndex];
                this.animationClip.tracks.splice(fovTrackIndex, 1);
                this.animationClip.duration = this.animationClip.tracks.reduce((max, t) => Math.max(max, t.times[t.times.length - 1]), 0);
            }
            else {
                this.fovTrack = null;
            }
            // hack. threejs skips last frame when seek time = clip duration
            this.animationClip.duration += 0.01;
            this.mixer = new three.AnimationMixer(this.body);
            const action = this.mixer.clipAction(this.animationClip);
            action.clampWhenFinished = true;
            action.play();
        }
        interpolateFovAtTime(time) {
            if (!this.fovTrack || !(this.camera instanceof three.PerspectiveCamera))
                return;
            const times = this.fovTrack.times;
            const values = this.fovTrack.values;
            if (time <= times[0]) {
                this.camera.fov = values[0];
            }
            else if (time >= times[times.length - 1]) {
                this.camera.fov = values[values.length - 1];
            }
            else {
                for (let i = 0; i < times.length - 1; i++) {
                    if (time >= times[i] && time <= times[i + 1]) {
                        const t = (time - times[i]) / (times[i + 1] - times[i]);
                        this.camera.fov = values[i] + t * (values[i + 1] - values[i]);
                        break;
                    }
                }
            }
            this.camera.updateProjectionMatrix();
        }
        /**
         * Transition to a specific position and orientation in world space.
         * Transform on eyes will be reset to 0 as a result of this.
         * @param position
         * @param quaternion
         * @param duration
         * @param ease
         * @param useSlerp
         * @param interrupt - Replace an active flyTo transition from its current pose.
         */
        flyTo(position, quaternion, duration = 1, ease = 'power1', useSlerp = true, interrupt = false) {
            if (interrupt && this.flight) {
                this.flight.kill();
                this.flight = null;
                this.inTransit = false;
                this.unpackTransform();
            }
            if (!this.isMoving()) {
                if (duration === 0) {
                    this.inTransit = true;
                    this.dispatchEvent({ type: 'CameraMoveStart' });
                    this.setWorldCoordinates({ position, quaternion });
                    this.dispatchEvent({ type: 'CameraMoveUpdate', progress: 1 });
                    this.inTransit = false;
                    this.dispatchEvent({ type: 'CameraMoveEnd' });
                    return;
                }
                const currentCoords = this.getWorldCoordinates();
                const currentValues = {
                    px: currentCoords.position.x,
                    py: currentCoords.position.y,
                    pz: currentCoords.position.z,
                    qx: currentCoords.quaternion.x,
                    qy: currentCoords.quaternion.y,
                    qz: currentCoords.quaternion.z,
                    qw: currentCoords.quaternion.w,
                    slerpAmt: 0,
                };
                const targetValues = {
                    px: position.x,
                    py: position.y,
                    pz: position.z,
                    qx: quaternion.x,
                    qy: quaternion.y,
                    qz: quaternion.z,
                    qw: quaternion.w,
                    slerpAmt: 1,
                };
                const tempQuaternion = new three.Quaternion();
                const startQuaternion = new three.Quaternion(currentValues.qx, currentValues.qy, currentValues.qz, currentValues.qw);
                const onStart = () => {
                    this.packTransform();
                    this.dispatchEvent({ type: 'CameraMoveStart' });
                };
                const onUpdate = (tween) => {
                    this.body.position.set(currentValues.px, currentValues.py, currentValues.pz);
                    if (useSlerp) {
                        tempQuaternion.slerpQuaternions(startQuaternion, quaternion, currentValues.slerpAmt);
                        this.head.setRotationFromQuaternion(tempQuaternion);
                    }
                    else {
                        this.head.quaternion.set(currentValues.qx, currentValues.qy, currentValues.qz, currentValues.qw);
                    }
                    this.dispatchEvent({
                        type: 'CameraMoveUpdate',
                        progress: tween.progress(),
                    });
                };
                const onComplete = () => {
                    this.inTransit = false;
                    this.flight = null;
                    this.unpackTransform();
                    this.dispatchEvent({ type: 'CameraMoveEnd' });
                };
                this.inTransit = true;
                this.flight = gsap__default.default.to(currentValues, Object.assign(Object.assign({ duration,
                    ease }, targetValues), { onStart, onUpdate: function () {
                        onUpdate(this);
                    }, onComplete }));
            }
        }
        /**
         * Transition to a specific keyframe on the animation clip
         * Transform on eyes will be reset to 0 as a result of this.
         * @param frame - frame
         * @param duration - duration
         * @param ease - ease
         */
        flyToKeyframe(frame, duration = 1, ease = 'power1') {
            if (this._hasAnimation && !this.isMoving()) {
                const currentValues = {
                    time: this.mixer.time,
                };
                const targetValues = {
                    time: this.animationClip.tracks[0].times[frame],
                };
                const onStart = () => {
                    this.inTransit = true;
                    this.dispatchEvent({ type: 'CameraMoveStart' });
                };
                const onUpdate = (tween) => {
                    this.mixer.setTime(currentValues.time);
                    this.interpolateFovAtTime(currentValues.time);
                    this.dispatchEvent({
                        type: 'CameraMoveUpdate',
                        progress: tween.progress(),
                    });
                };
                const onComplete = () => {
                    this.inTransit = false;
                    this.dispatchEvent({ type: 'CameraMoveEnd' });
                };
                gsap__default.default.to(currentValues, Object.assign(Object.assign({ duration,
                    ease }, targetValues), { onStart, onUpdate: function () {
                        onUpdate(this);
                    }, onComplete }));
            }
        }
        /**
         * @param percentage - percentage of animation clip to move to, between 0 and 1
         */
        setAnimationPercentage(percentage) {
            if (this._hasAnimation) {
                const time = Math.max(0, Math.min(percentage * this.animationClip.duration, this.animationClip.duration - 0.0001));
                this.mixer.setTime(time);
                this.interpolateFovAtTime(time);
            }
        }
        /**
         * @param time - timestamp of animation clip to move to
         */
        setAnimationTime(time) {
            if (this._hasAnimation) {
                this.mixer.setTime(time);
                this.interpolateFovAtTime(time);
            }
        }
        /**
         * @param frame - frame of animation clip to move to
         */
        setAnimationKeyframe(frame) {
            if (this._hasAnimation) {
                const time = this.animationClip.tracks[0].times[frame];
                this.mixer.setTime(time);
                this.interpolateFovAtTime(time);
            }
        }
    }

    class BaseAdaptor extends three.EventDispatcher {
        constructor() {
            super();
        }
    }

    const defaultProps$9 = {
        keyMapping: {
            forward: ['ArrowUp', 'w', 'W'],
            backward: ['ArrowDown', 's', 'S'],
            left: ['ArrowLeft', 'a', 'A'],
            right: ['ArrowRight', 'd', 'D'],
            up: ['e', 'E', 'u', 'U'],
            down: ['q', 'Q', 'n', 'N'],
        },
        dampingFactor: 0.5,
        incrementor: 1,
        preventBubbling: true,
    };
    /**
     * Parse keyboard events and emit either dampened values for continuous keypresses, or trigger events named according to a provided keymapping.
     * @remarks
     * See {@link three-story-controls#KeyboardAdaptorProps} for all properties that can be passed to the constructor.
     * See {@link three-story-controls#KeyboardAdaptorDiscreteEvent} and {@link three-story-controls#KeyboardAdaptorContinuousEvent} for emitted event signatures.
     * @example Continuous adaptor
     * ```javascript
     * const keyboardAdaptor = new KeyboardAdaptor({ type: 'continuous', dampingFactor: 0.2 })
     * keyboardAdaptor.connect()
     * keyboardAdaptor.addEventListener('update', (event) => {
     *   cube.rotation.y += event.deltas.right - event.deltas.left
     *   cube.rotation.x += event.deltas.up - event.deltas.down
     * )}
     * function animate() {
     *  keyboardAdaptor.update()
     *  window.requestAnimationFrame(animate)
     * }
     * animate()
     * ```
     */
    class KeyboardAdaptor extends BaseAdaptor {
        constructor(props) {
            super();
            Object.assign(this, defaultProps$9, props);
            const values = {};
            for (const key in this.keyMapping) {
                values[key] = 0;
            }
            this.damper = new Damper({
                values,
                dampingFactor: this.dampingFactor,
            });
            this.onKeyUp = this.onKeyUp.bind(this);
            this.onKeyDown = this.onKeyDown.bind(this);
        }
        connect() {
            document.addEventListener('keyup', this.onKeyUp, true);
            document.addEventListener('keydown', this.onKeyDown, true);
            this.connected = true;
        }
        disconnect() {
            document.removeEventListener('keyup', this.onKeyUp, true);
            document.removeEventListener('keydown', this.onKeyDown, true);
            this.connected = false;
        }
        update() {
            if (this.type === 'continuous' && !this.damper.reachedTarget()) {
                this.damper.update();
                this.dispatchEvent({
                    type: 'update',
                    values: this.damper.getCurrentValues(),
                    deltas: this.damper.getDeltaValues(),
                });
                if (this.damper.reachedTarget()) {
                    this.damper.resetAll(0);
                    this.dispatchEvent({
                        type: 'inertiacomplete',
                    });
                }
            }
        }
        isEnabled() {
            return this.connected;
        }
        onKeyUp(event) {
            if (this.type === 'discrete') {
                for (const name in this.keyMapping) {
                    if (this.keyMapping[name].includes(event.key)) {
                        if (this.preventBubbling)
                            event.preventDefault();
                        this.dispatchEvent({
                            type: 'trigger',
                            trigger: name,
                        });
                        break;
                    }
                }
            }
        }
        onKeyDown(event) {
            if (this.type === 'continuous') {
                for (const name in this.keyMapping) {
                    if (this.keyMapping[name].includes(event.key)) {
                        if (this.preventBubbling)
                            event.preventDefault();
                        this.damper.addToTarget(name, this.incrementor);
                        break;
                    }
                }
            }
        }
    }

    const defaultProps$8 = {
        dampingFactor: 0.5,
        shouldNormalize: true,
        normalizeAroundZero: true,
        multipointerThreshold: 100,
    };
    /**
     * Parse pointer events to emit dampened, normalized coordinates along with the pointer count (for detecting multi-touch or drag events)
     * @remarks
     * See {@link three-story-controls#PointerAdaptorProps} for all properties that can be passed to the constructor.
     * See {@link three-story-controls#PointerAdaptorEvent} for emitted event signatures.
     * Note: CSS property `touch-action: none` will probably be needed on listener element.
     * @example Pointer adaptor
     * ```javascript
     * const pointerAdaptor = new PointerAdaptor()
     * pointerAdaptor.connect()
     * pointerAdaptor.addEventListener('update', (event) => {
     *  switch(event.pointerCount) {
     *    case 0:
     *      cube.scale.x = event.values.x
     *      cube.scale.y = event.values.y
     *      break
     *    case 1:
     *      cube.position.x += event.deltas.x
     *      cube.position.y -= event.deltas.y
     *      break
     *    default:
     *      break
     *  }
     * })
     *
     * // in RAF loop:
     * function animate(t) {
     *  pointerAdaptor.update(t)
     * }
     * ```
     */
    class PointerAdaptor extends BaseAdaptor {
        constructor(props) {
            super();
            this.domElement = document.body;
            this.shouldNormalize = true;
            this.normalizeAroundZero = true;
            this.pointerCount = 0;
            this.recordedPosition = false;
            this.cache = [];
            this.lastDownTime = 0;
            this.lastUpTime = 0;
            Object.assign(this, defaultProps$8, props);
            this.damper = new Damper({
                values: { x: null, y: null },
                dampingFactor: this.dampingFactor,
            });
            this.setDimensions();
            this.onPointerMove = this.onPointerMove.bind(this);
            this.onPointerUp = this.onPointerUp.bind(this);
            this.onPointerDown = this.onPointerDown.bind(this);
            this.onResize = this.onResize.bind(this);
        }
        connect() {
            this.domElement.addEventListener('pointermove', this.onPointerMove, { passive: true });
            this.domElement.addEventListener('pointerdown', this.onPointerDown, { passive: true });
            this.domElement.addEventListener('pointerleave', this.onPointerUp, { passive: true });
            this.domElement.addEventListener('pointerup', this.onPointerUp, { passive: true });
            window.addEventListener('resize', this.onResize);
            this.connected = true;
        }
        disconnect() {
            this.domElement.removeEventListener('pointermove', this.onPointerMove);
            this.domElement.removeEventListener('pointerdown', this.onPointerDown);
            this.domElement.removeEventListener('pointerleave', this.onPointerUp);
            this.domElement.removeEventListener('pointerup', this.onPointerUp);
            this.connected = false;
        }
        update(time) {
            if (this.pointerCount !== this.cache.length &&
                time - this.lastDownTime > this.multipointerThreshold &&
                time - this.lastUpTime > this.multipointerThreshold) {
                this.pointerCount = this.cache.length;
                if (this.pointerCount === 0) {
                    this.damper.resetAll(null);
                    this.recordedPosition = false;
                }
                else {
                    this.damper.resetData(this.getPointerPosition(this.cache[0]));
                    this.recordedPosition = true;
                }
            }
            if (!this.damper.reachedTarget()) {
                this.damper.update();
                this.dispatchEvent({
                    type: 'update',
                    values: this.shouldNormalize
                        ? this.normalize(this.damper.getCurrentValues(), this.normalizeAroundZero)
                        : this.damper.getCurrentValues(),
                    deltas: this.shouldNormalize
                        ? this.normalize(this.damper.getDeltaValues(), false)
                        : this.damper.getDeltaValues(),
                    pointerCount: this.pointerCount,
                });
                if (this.damper.reachedTarget()) {
                    this.dispatchEvent({ type: 'inertiacomplete' });
                }
            }
        }
        isEnabled() {
            return this.connected;
        }
        setDimensions() {
            this.width = this.domElement.getBoundingClientRect().width;
            this.height = this.domElement.getBoundingClientRect().height;
        }
        getPointerPosition(event) {
            // event.offsetLeft is still experimental
            return {
                x: Math.max(0, Math.min(this.width, event.x - this.domElement.offsetLeft)),
                y: Math.max(0, Math.min(this.height, event.y - this.domElement.offsetTop)),
            };
        }
        normalize(values, aroundZero) {
            let x = values.x / this.width;
            let y = values.y / this.height;
            if (aroundZero) {
                x = x * 2 - 1;
                y = y * 2 - 1;
            }
            return { x, y };
        }
        onPointerMove(event) {
            if (this.pointerCount === this.cache.length) {
                if (this.cache.length === 0) {
                    if (!this.recordedPosition) {
                        this.damper.resetData(this.getPointerPosition(event));
                        this.recordedPosition = true;
                    }
                    else {
                        this.damper.setTarget(this.getPointerPosition(event));
                    }
                }
                else {
                    if (event.pointerId === this.cache[0].pointerId) {
                        this.damper.setTarget(this.getPointerPosition(event));
                    }
                }
            }
        }
        onPointerDown(event) {
            // only deals with left mouse button right now
            // TODO: add some logic for optional right button events
            if (event.button === 0) {
                this.cache.push(event);
                this.lastDownTime = window.performance.now();
            }
        }
        onPointerUp(event) {
            if (event.button === 0 || event.type === 'pointerleave') {
                for (let i = 0; i < this.cache.length; i++) {
                    if (this.cache[i].pointerId == event.pointerId) {
                        this.cache.splice(i, 1);
                        break;
                    }
                }
                this.lastUpTime = window.performance.now();
            }
        }
        onResize() {
            this.setDimensions();
        }
    }

    const defaultProps$7 = {
        startOffset: '0px',
        endOffset: '0px',
        buffer: 0.1,
        dampingFactor: 0.5,
    };
    /**
     * Emits normalized values for the amount a given DOM element has been scrolled through.
     * @remarks
     * See {@link three-story-controls#ScrollAdaptorProps} for all properties that can be passed to the constructor.
     * See {@link three-story-controls#ScrollAdaptorEvent} for emitted event signatures.
     * @example Scroll adaptor
     * ```javascript
     * const scrollAdaptor = new ScrollAdaptor({ scrollElement: document.querySelector('.scroller'), dampingFactor: 0.1 })
     * scrollAdaptor.connect()
     * scrollAdaptor.addEventListener('update', (event) => {
     *   cube.rotation.y = event.dampenedValues.scrollPercent*Math.PI*2
     * })
     * ```
     */
    class ScrollAdaptor extends BaseAdaptor {
        constructor(props) {
            super();
            this.dimensionsNeedUpdate = false;
            Object.assign(this, defaultProps$7, props);
            this.lastSeenScrollValue = window.scrollY || -1;
            this.previousScrollValue = this.lastSeenScrollValue;
            this.values = {
                scrollPx: null,
                scrollPercent: null,
            };
            this.damper = new Damper({
                values: this.values,
                dampingFactor: this.dampingFactor,
            });
            this.calculateDimensions = this.calculateDimensions.bind(this);
            this.onScroll = this.onScroll.bind(this);
            this.resizeObserver = new ResizeObserver(() => {
                this.dimensionsNeedUpdate = true;
            });
            this.calculateDimensions();
        }
        connect() {
            window.addEventListener('scroll', this.onScroll, { passive: true });
            this.resizeObserver.observe(this.scrollElement);
            this.connected = true;
        }
        disconnect() {
            window.removeEventListener('scroll', this.onScroll);
            this.resizeObserver.unobserve(this.scrollElement);
            this.connected = false;
        }
        update() {
            if (this.dimensionsNeedUpdate) {
                this.calculateDimensions();
                this.dimensionsNeedUpdate = false;
            }
            if (this.lastSeenScrollValue !== this.previousScrollValue &&
                this.lastSeenScrollValue >= this.bufferedStartPosition &&
                this.lastSeenScrollValue <= this.bufferedEndPosition) {
                const scrollPx = Math.max(0, Math.min(this.distance, this.lastSeenScrollValue - this.startPosition));
                const scrollPercent = Math.max(0, Math.min(1, scrollPx / this.distance));
                this.values = {
                    scrollPx,
                    scrollPercent,
                };
                this.damper.setTarget(this.values);
                this.previousScrollValue = this.lastSeenScrollValue;
            }
            if (!this.damper.reachedTarget()) {
                this.damper.update();
                this.dispatchEvent({
                    type: 'update',
                    values: this.values,
                    dampenedValues: this.damper.getCurrentValues(),
                });
                if (this.damper.reachedTarget()) {
                    this.dispatchEvent({ type: 'inertiacomplete' });
                }
            }
        }
        isEnabled() {
            return this.connected;
        }
        parseOffset(offset) {
            let amount = 0;
            if (offset) {
                amount = parseInt(offset);
                if (offset.indexOf('vh') !== -1) {
                    amount = (amount * window.innerHeight) / 100;
                }
                else if (this.distance && offset.indexOf('%') !== -1) {
                    amount = (amount * this.distance) / 100;
                }
            }
            return amount;
        }
        calculateOffset(element) {
            if (!element)
                return 0;
            return this.calculateOffset(element.offsetParent) + element.offsetTop;
        }
        calculateDimensions() {
            const elementHeight = this.scrollElement.clientHeight;
            const offsetTop = this.calculateOffset(this.scrollElement);
            this.startPosition = offsetTop - window.innerHeight + this.parseOffset(this.startOffset);
            this.endPosition = offsetTop + elementHeight + this.parseOffset(this.endOffset);
            this.distance = this.endPosition - this.startPosition;
            this.bufferedStartPosition = Math.max(0, this.startPosition * (1 - this.buffer));
            this.bufferedEndPosition = Math.min(this.endPosition * (1 + this.buffer), document.body.getBoundingClientRect().height);
        }
        onScroll() {
            this.lastSeenScrollValue = window.scrollY;
        }
    }

    const defaultProps$6 = {
        thresholdX: 60,
        thresholdY: 60,
    };
    /**
     * Emits events in response to swipe gestures above a given threshold.
     * @remarks
     * See {@link three-story-controls#SwipeAdaptorProps} for all properties that can be passed to the constructor.
     * See {@link three-story-controls#SwipeAdaptorEvent} for emitted event signatures.
     * Note: CSS property `touch-action: none` will probably be needed on listener element
     * @example Swipe adaptor
     * ```javascript
     * const swipeAdaptor = new SwipeAdaptor()
     * swipeAdaptor.connect()
     * swipeAdaptor.addEventListener('trigger', (event) => {
     *   cube.scale.y += event.y*0.1
     * })
     * ```
     */
    class SwipeAdaptor extends BaseAdaptor {
        constructor(props = {}) {
            super();
            this.domElement = document.body;
            Object.assign(this, defaultProps$6, props);
            this.onPointerUp = this.onPointerUp.bind(this);
            this.onPointerDown = this.onPointerDown.bind(this);
        }
        connect() {
            this.domElement.addEventListener('pointerdown', this.onPointerDown, { passive: true });
            this.domElement.addEventListener('pointerup', this.onPointerUp, { passive: true });
            this.connected = true;
        }
        disconnect() {
            this.domElement.removeEventListener('pointerdown', this.onPointerDown);
            this.domElement.removeEventListener('pointerup', this.onPointerUp);
            this.connected = false;
        }
        update() {
            // nothing to do here
        }
        isEnabled() {
            return this.connected;
        }
        onPointerDown(event) {
            if (event.pointerType !== 'mouse' && event.isPrimary) {
                this.startX = event.screenX;
                this.startY = event.screenY;
            }
        }
        onPointerUp(event) {
            if (event.pointerType !== 'mouse' && event.isPrimary) {
                const diffX = event.screenX - this.startX;
                const diffY = event.screenY - this.startY;
                if (Math.abs(diffX) >= this.thresholdX || Math.abs(diffY) >= this.thresholdY) {
                    this.dispatchEvent({
                        type: 'trigger',
                        x: Math.abs(diffX) >= this.thresholdX ? Math.sign(diffX) : 0,
                        y: Math.abs(diffY) >= this.thresholdY ? Math.sign(-1 * diffY) : 0,
                    });
                }
            }
        }
    }

    const defaultProps$5 = {
        dampingFactor: 0.5,
        thresholdX: 15,
        thresholdY: 15,
        debounceDuration: 700,
    };
    /**
     * Parse mouse wheel events and emit either dampened values, or trigger events for swipes that cross a given threshold.
     * @remarks
     * See {@link three-story-controls#WheelAdaptorProps} for all properties that can be passed to the constructor.
     * See {@link three-story-controls#WheelAdaptorDiscreteEvent} and {@link three-story-controls#WheelAdaptorContinuousEvent} for emitted event signatures.
     * @example Discrete adaptor
     * ```javascript
     * const wheelAdaptor = new WheelAdaptor({ type: 'discrete' })
     * wheelAdaptor.connect()
     * wheelAdaptor.addEventListener('trigger', (event) => {
     *   cube.scale.y += event.y*0.1
     * })
     * ```
     */
    class WheelAdaptor extends BaseAdaptor {
        constructor(props) {
            super();
            this.lastThresholdTrigger = 0;
            Object.assign(this, defaultProps$5, props);
            this.damper = new Damper({
                values: { x: 0, y: 0 },
                dampingFactor: this.dampingFactor,
            });
            this.onWheel = this.onWheel.bind(this);
        }
        connect() {
            const element = this.domElement || window;
            element.addEventListener('wheel', this.onWheel, { passive: true });
            this.connected = true;
        }
        disconnect() {
            const element = this.domElement || window;
            element.removeEventListener('wheel', this.onWheel);
            this.connected = false;
        }
        update() {
            if (this.type === 'continuous' && !this.damper.reachedTarget()) {
                this.damper.update();
                this.dispatchEvent({
                    type: 'update',
                    values: this.damper.getCurrentValues(),
                    deltas: this.damper.getDeltaValues(),
                });
                if (this.damper.reachedTarget()) {
                    this.damper.resetAll(0);
                    this.dispatchEvent({
                        type: 'inertiacomplete',
                    });
                }
            }
        }
        isEnabled() {
            return this.connected;
        }
        onWheel(event) {
            if (this.type === 'continuous') {
                this.damper.addToTarget('x', event.deltaX);
                this.damper.addToTarget('y', event.deltaY);
            }
            else if (this.type === 'discrete') {
                if (Math.abs(event.deltaX) >= this.thresholdX || Math.abs(event.deltaY) >= this.thresholdY) {
                    const now = window.performance.now();
                    if (now - this.lastThresholdTrigger > this.debounceDuration) {
                        this.lastThresholdTrigger = now;
                        this.dispatchEvent({
                            type: 'trigger',
                            x: Math.abs(event.deltaX) >= this.thresholdX ? Math.sign(event.deltaX) : 0,
                            y: Math.abs(event.deltaY) >= this.thresholdY ? Math.sign(event.deltaY) : 0,
                        });
                    }
                }
            }
        }
    }

    const defaultProps$4 = {
        pointerDampFactor: 0.3,
        pointerScaleFactor: 4,
        keyboardDampFactor: 0.5,
        keyboardScaleFactor: 0.5,
        wheelDampFactor: 0.25,
        wheelScaleFactor: 0.05,
        panDegreeFactor: Math.PI / 4,
        tiltDegreeFactor: Math.PI / 10,
    };
    /**
     * Control scheme to move the camera with arrow/WASD keys and mouse wheel; and rotate the camera with click-and-drag events.
     * @remarks
     * Control scheme to move the camera with arrow/WASD keys and mouse wheel; and rotate the camera with click-and-drag events.
     *  On a touch device, 1 finger swipe rotates the camera, and 2 fingers tranlsate/move the camera.
     *
     *
     *  Note: CSS property `touch-action: none` will probably be needed on listener element.
     *
     * See {@link three-story-controls#FreeMovementControlsProps} for all properties that can be passed to the constructor.
     *
     * {@link https://kagawa0710.github.io/three-story-controls/examples/demos/freemove | DEMO }
     *
     * @example
     * ```js
     * const scene = new Scene()
     * const camera = new PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
     * const cameraRig = new CameraRig(camera, scene)
     * const controls = new FreeMovementControls(cameraRig)
     *
     * controls.enable()
     *
     * // render loop
     * function animate(t) {
     *  controls.update(t)
     * }
     * ```
     *
     */
    class FreeMovementControls {
        /** {@inheritDoc three-story-controls#FreeMovementControlsProps#} */
        constructor(cameraRig, props = {}) {
            this.enabled = false;
            this.cameraRig = cameraRig;
            this.wheelScaleFactor = props.wheelScaleFactor || defaultProps$4.wheelScaleFactor;
            this.pointerScaleFactor = props.pointerScaleFactor || defaultProps$4.pointerScaleFactor;
            this.panDegreeFactor = props.panDegreeFactor || defaultProps$4.panDegreeFactor;
            this.tiltDegreeFactor = props.tiltDegreeFactor || defaultProps$4.tiltDegreeFactor;
            this.keyboardAdaptor = new KeyboardAdaptor({
                type: 'continuous',
                dampingFactor: props.keyboardDampFactor || defaultProps$4.keyboardDampFactor,
                incrementor: props.keyboardScaleFactor || defaultProps$4.keyboardScaleFactor,
            });
            this.wheelAdaptor = new WheelAdaptor({
                type: 'continuous',
                dampingFactor: props.wheelDampFactor || defaultProps$4.wheelDampFactor,
                domElement: props.domElement || document.body,
            });
            this.pointerAdaptor = new PointerAdaptor({
                domElement: props.domElement || document.body,
                dampingFactor: props.pointerDampFactor || defaultProps$4.pointerDampFactor,
            });
            this.onWheel = this.onWheel.bind(this);
            this.onKey = this.onKey.bind(this);
            this.onPointer = this.onPointer.bind(this);
        }
        isEnabled() {
            return this.enabled;
        }
        enable() {
            this.wheelAdaptor.connect();
            this.keyboardAdaptor.connect();
            this.pointerAdaptor.connect();
            this.wheelAdaptor.addEventListener('update', this.onWheel);
            this.keyboardAdaptor.addEventListener('update', this.onKey);
            this.pointerAdaptor.addEventListener('update', this.onPointer);
            this.enabled = true;
        }
        disable() {
            this.wheelAdaptor.disconnect();
            this.keyboardAdaptor.disconnect();
            this.pointerAdaptor.disconnect();
            this.wheelAdaptor.removeEventListener('update', this.onWheel);
            this.keyboardAdaptor.removeEventListener('update', this.onKey);
            this.pointerAdaptor.removeEventListener('update', this.onPointer);
            this.enabled = false;
        }
        onWheel(event) {
            this.cameraRig.do(exports.CameraAction.Dolly, event.deltas.y * this.wheelScaleFactor);
            this.cameraRig.do(exports.CameraAction.Truck, event.deltas.x * this.wheelScaleFactor);
        }
        onKey(event) {
            this.cameraRig.do(exports.CameraAction.Dolly, event.values.backward - event.values.forward);
            this.cameraRig.do(exports.CameraAction.Truck, event.values.right - event.values.left);
            this.cameraRig.do(exports.CameraAction.Pedestal, event.values.up - event.values.down);
        }
        onPointer(event) {
            switch (event.pointerCount) {
                case 1:
                    this.cameraRig.do(exports.CameraAction.Pan, event.deltas.x * this.panDegreeFactor);
                    this.cameraRig.do(exports.CameraAction.Tilt, event.deltas.y * this.tiltDegreeFactor);
                    break;
                case 2:
                    this.cameraRig.do(exports.CameraAction.Dolly, -event.deltas.y * this.pointerScaleFactor);
                    this.cameraRig.do(exports.CameraAction.Truck, -event.deltas.x * this.pointerScaleFactor);
                    break;
            }
        }
        update(time) {
            if (this.enabled) {
                this.keyboardAdaptor.update();
                this.wheelAdaptor.update();
                this.pointerAdaptor.update(time);
            }
        }
    }

    /** Built-in easing functions */
    const Easings = {
        linear: (t) => t,
        easeInQuad: (t) => t * t,
        easeOutQuad: (t) => t * (2 - t),
        easeInOutQuad: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
        easeInCubic: (t) => t * t * t,
        easeOutCubic: (t) => --t * t * t + 1,
        easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1),
    };
    const defaultProps$3 = {
        startOffset: '0px',
        endOffset: '0px',
        dampingFactor: 1,
        buffer: 0.1,
        cameraStart: '0%',
        cameraEnd: '100%',
        scrollActions: [],
    };
    const mapRange = (number, inMin, inMax, outMin, outMax) => {
        return Math.max(outMin, Math.min(outMax, (number - inMin) * ((outMax - outMin) / (inMax - inMin)) + outMin));
    };
    const applyPiecewiseEasing = (t, segments) => {
        for (const seg of segments) {
            if (t >= seg.start && t <= seg.end) {
                const localT = (t - seg.start) / (seg.end - seg.start);
                return seg.start + seg.ease(localT) * (seg.end - seg.start);
            }
        }
        return t;
    };
    /**
     * Control scheme to scrub through the CameraRig's `AnimationClip` based on the scroll of a DOM Element
     * @remarks
     * Control scheme to scrub through the CameraRig's `AnimationClip` based on the scroll of a DOM Element.
     *  These controls expect to observe an element that is a few viewports long, and use the scroll distance to scrub through a camera animation.
     *  By default, the 'start' of the animation is when the element starts to be in view (ie the top of the element aligns with the bottom of the viewport),
     *  and the 'end' is when the element goes out of view (when the bottom of the elements aligns with the top of the viewport).
     *  These trigger points can be customised with the `cameraStart` and `cameraEnd` properties. Additional scroll-dependant procedures can also be defined through `scrollActions`.
     *
     *
     * See {@link three-story-controls#ScrollControlsProps} for all properties that can be passed to the constructor.
     *
     * {@link https://kagawa0710.github.io/three-story-controls/examples/demos/scroll-controls/ | DEMO }
     *
     * @example
     * ```js
     * const scene = new Scene()
     * const gltfLoader = new GLTFLoader()
     * const camera = new PerspectiveCamera()
     * const cameraRig = new CameraRig(camera, scene)
     * const controls = new ScrollControls(cameraRig, {
     *  scrollElement: document.querySelector('.scroller'),
     *  cameraStart: '12%',
     *  cameraEnd: '90%',
     *  scrollActions: [
     *    { start: '0%' , end: '10%', callback: e => fadeInElement(e) },
     *    { start: '85%' , end: '100%', callback: e => fadeOutElement(e) }
     *  ]
     * })
     *
     * function fadeInElement(progress) { // entry fade transition }
     * function fadeOutElement(progress) { // exit fade transition }
     *
     * gltfLoader.load(cameraPath, (gltf) => {
     *  cameraRig.setAnimationClip(gltf.animations[0])
     *  cameraRig.setAnimationTime(0)
     *  controls.enable()
     * })
     *
     * // render loop
     * function animate() {
     *  controls.update()
     * }
     * ```
     */
    class ScrollControls {
        constructor(cameraRig, props) {
            var _a, _b, _c, _d, _e, _f;
            this.enabled = false;
            this.cameraStartPx = 0;
            this.cameraEndPx = 0;
            this.cameraBufferedStartPx = 0;
            this.cameraBufferedEndPx = 0;
            this.cameraRig = cameraRig;
            this.cameraRig.setAnimationTime(0);
            this.scrollAdaptor = new ScrollAdaptor({
                scrollElement: props.scrollElement,
                dampingFactor: props.dampingFactor || defaultProps$3.dampingFactor,
                startOffset: props.startOffset || defaultProps$3.startOffset,
                endOffset: props.endOffset || defaultProps$3.endOffset,
                buffer: props.buffer || defaultProps$3.buffer,
            });
            this.cameraStart = (_a = props.cameraStart) !== null && _a !== void 0 ? _a : defaultProps$3.cameraStart;
            this.cameraEnd = (_b = props.cameraEnd) !== null && _b !== void 0 ? _b : defaultProps$3.cameraEnd;
            this.scrollActions = (_c = props.scrollActions) !== null && _c !== void 0 ? _c : defaultProps$3.scrollActions;
            this.buffer = (_d = props.buffer) !== null && _d !== void 0 ? _d : defaultProps$3.buffer;
            this.ease = (_e = props.ease) !== null && _e !== void 0 ? _e : null;
            this.easeSegments = (_f = props.easeSegments) !== null && _f !== void 0 ? _f : null;
            this.calculateStops();
            this.onScroll = this.onScroll.bind(this);
        }
        isEnabled() {
            return this.enabled;
        }
        enable() {
            this.scrollAdaptor.connect();
            this.scrollAdaptor.addEventListener('update', this.onScroll);
            this.enabled = true;
        }
        disable() {
            this.scrollAdaptor.disconnect();
            this.scrollAdaptor.removeEventListener('update', this.onScroll);
            this.enabled = false;
        }
        update() {
            if (this.enabled) {
                this.scrollAdaptor.update();
            }
        }
        calculateStops() {
            this.cameraStartPx = this.scrollAdaptor.parseOffset(this.cameraStart);
            this.cameraEndPx = this.scrollAdaptor.parseOffset(this.cameraEnd);
            this.cameraBufferedStartPx = this.cameraStartPx * (1 - this.buffer);
            this.cameraBufferedEndPx = this.cameraEndPx * (1 + this.buffer);
            this.scrollActions.forEach((action) => {
                action.startPx = this.scrollAdaptor.parseOffset(action.start);
                action.endPx = this.scrollAdaptor.parseOffset(action.end);
                action.bufferedStartPx = action.startPx * (1 - this.buffer);
                action.bufferedEndPx = action.endPx * (1 + this.buffer);
            });
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onScroll(event) {
            const progress = event.dampenedValues.scrollPx;
            if (progress >= this.cameraBufferedStartPx && progress <= this.cameraBufferedEndPx) {
                let animProgress = mapRange(progress, this.cameraStartPx, this.cameraEndPx, 0, 1);
                if (this.easeSegments) {
                    animProgress = applyPiecewiseEasing(animProgress, this.easeSegments);
                }
                else if (this.ease) {
                    animProgress = this.ease(animProgress);
                }
                this.cameraRig.setAnimationPercentage(animProgress);
            }
            this.scrollActions.forEach((action) => {
                if (progress >= action.bufferedStartPx && progress <= action.bufferedEndPx) {
                    action.callback(mapRange(progress, action.startPx, action.endPx, 0, 1));
                }
            });
        }
    }

    const defaultProps$2 = {
        cycle: false,
        useKeyboard: true,
    };
    /**
     * Control scheme to transition the camera between given points in world space.
     * @remarks
     * See {@link three-story-controls#StoryPointsControlsProps} for all properties that can be passed to the constructor.
     *
     * Use {@link StoryPointMarker} for a fixed view or {@link ModelStoryPoint} to look at a scene object.
     *
     * {@link https://kagawa0710.github.io/three-story-controls/examples/demos/story-points/ | DEMO }
     *
     * @example
     * ```js
     *
     * const controls = new StoryPointsControls(rig, [
     *   { position: new Vector3(0, 2, 8), target: model, caption: 'Overview', element: overviewButton },
     *   { position: new Vector3(1, 4, 3), target: lamp, caption: 'Lantern', element: lampButton },
     * ], { captionElement: description })
     * controls.enable()
     * controls.goToPOI(0)
     * ```
     */
    class StoryPointsControls extends three.EventDispatcher {
        constructor(cameraRig, pois = [], props = {}) {
            super();
            this.projected = new three.Vector3();
            this.currentIndex = null;
            this.upcomingIndex = null;
            this.enabled = false;
            this.cameraRig = cameraRig;
            this.pois = pois;
            this.annotations = pois.filter((point) => 'target' in point && !!point.annotation);
            Object.assign(this, defaultProps$2, props);
            if (this.useKeyboard) {
                this.keyboardAdaptor = new KeyboardAdaptor({
                    type: 'discrete',
                    keyMapping: {
                        next: ['ArrowDown', 'ArrowRight'],
                        prev: ['ArrowUp', 'ArrowLeft'],
                    },
                });
                this.onKey = this.onKey.bind(this);
            }
            this.onElementClick = this.onElementClick.bind(this);
            this.onCameraStart = this.onCameraStart.bind(this);
            this.onCameraUpdate = this.onCameraUpdate.bind(this);
            this.onCameraEnd = this.onCameraEnd.bind(this);
        }
        /** Last reached point. During a flight, use the change event for the selected destination. */
        getCurrentIndex() {
            return this.currentIndex;
        }
        nextPOI() {
            var _a, _b;
            if (!this.pois.length)
                return;
            const next = ((_b = (_a = this.upcomingIndex) !== null && _a !== void 0 ? _a : this.currentIndex) !== null && _b !== void 0 ? _b : -1) + 1;
            if (next >= this.pois.length && !this.cycle) {
                this.dispatchEvent({
                    type: 'ExitPOIs',
                    exitFrom: 'end',
                });
            }
            else {
                this.goToPOI(next % this.pois.length);
            }
        }
        prevPOI() {
            var _a, _b;
            if (!this.pois.length)
                return;
            const prev = ((_b = (_a = this.upcomingIndex) !== null && _a !== void 0 ? _a : this.currentIndex) !== null && _b !== void 0 ? _b : 0) - 1;
            if (prev < 0 && !this.cycle) {
                this.dispatchEvent({
                    type: 'ExitPOIs',
                    exitFrom: 'start',
                });
            }
            else {
                this.goToPOI((prev + this.pois.length) % this.pois.length);
            }
        }
        /** Select the nearest registered ancestor. A world-space hit selects the closest anchor on that object. */
        goToObject(object, hit) {
            var _a, _b;
            if (this.cameraRig.isMoving() && this.upcomingIndex === null)
                return false;
            for (let node = object; node; node = node.parent) {
                let index = -1;
                let distance = Infinity;
                for (const [i, point] of this.pois.entries()) {
                    if (!('target' in point) || point.target !== node)
                        continue;
                    if (!hit) {
                        index = i;
                        break;
                    }
                    const anchor = (_b = (_a = point.anchor) !== null && _a !== void 0 ? _a : point.focus) !== null && _b !== void 0 ? _b : new three.Vector3();
                    const d = node.localToWorld(anchor.clone()).distanceToSquared(hit);
                    if (d < distance) {
                        index = i;
                        distance = d;
                    }
                }
                if (index !== -1) {
                    this.goToPOI(index);
                    return true;
                }
            }
            return false;
        }
        goToPOI(index) {
            var _a, _b, _c, _d;
            const point = this.pois[index];
            if (!Number.isInteger(index) || !point)
                throw new RangeError('Invalid story point index');
            if (this.cameraRig.isMoving() && this.upcomingIndex === null)
                return;
            let quaternion = point.quaternion;
            if (!quaternion && 'target' in point) {
                const target = point.target.localToWorld((_b = (_a = point.focus) === null || _a === void 0 ? void 0 : _a.clone()) !== null && _b !== void 0 ? _b : new three.Vector3());
                const up = this.cameraRig.getAxisVectorFor(exports.CameraAction.Pan);
                quaternion = new three.Quaternion().setFromRotationMatrix(new three.Matrix4().lookAt(point.position, target, up));
            }
            const previous = (_c = this.upcomingIndex) !== null && _c !== void 0 ? _c : this.currentIndex;
            this.upcomingIndex = index;
            this.cameraRig.flyTo(point.position, quaternion, point.duration, point.ease, point.useSlerp, true);
            if (previous !== index) {
                if (previous !== null)
                    this.setCurrent(this.pois[previous], false);
                this.setCurrent(point, true);
                if (this.captionElement)
                    this.captionElement.textContent = (_d = point.caption) !== null && _d !== void 0 ? _d : '';
                this.dispatchEvent({ type: 'change', index, point });
            }
        }
        enable() {
            var _a;
            if (this.enabled)
                return;
            if (!this.cameraRig.isMoving())
                this.onCameraEnd();
            for (const point of this.pois)
                (_a = point.element) === null || _a === void 0 ? void 0 : _a.addEventListener('click', this.onElementClick);
            for (const { annotation } of this.annotations) {
                annotation.hidden = true;
                annotation.addEventListener('click', this.onElementClick);
            }
            if (this.useKeyboard) {
                this.keyboardAdaptor.connect();
                this.keyboardAdaptor.addEventListener('trigger', this.onKey);
            }
            this.cameraRig.addEventListener('CameraMoveStart', this.onCameraStart);
            this.cameraRig.addEventListener('CameraMoveUpdate', this.onCameraUpdate);
            this.cameraRig.addEventListener('CameraMoveEnd', this.onCameraEnd);
            this.enabled = true;
        }
        disable() {
            var _a;
            for (const point of this.pois)
                (_a = point.element) === null || _a === void 0 ? void 0 : _a.removeEventListener('click', this.onElementClick);
            for (const { annotation } of this.annotations) {
                annotation.removeEventListener('click', this.onElementClick);
                annotation.hidden = true;
            }
            if (this.useKeyboard) {
                this.keyboardAdaptor.disconnect();
                this.keyboardAdaptor.removeEventListener('trigger', this.onKey);
            }
            this.cameraRig.removeEventListener('CameraMoveStart', this.onCameraStart);
            this.cameraRig.removeEventListener('CameraMoveUpdate', this.onCameraUpdate);
            this.cameraRig.removeEventListener('CameraMoveEnd', this.onCameraEnd);
            this.enabled = false;
        }
        /** Project annotations into a positioned overlay with the same bounds as the canvas. */
        update() {
            if (!this.enabled || !this.annotations.length)
                return;
            const { camera } = this.cameraRig;
            camera.updateWorldMatrix(true, false);
            for (const { target, annotation, anchor } of this.annotations) {
                if (anchor)
                    this.projected.copy(anchor);
                else
                    this.projected.set(0, 0, 0);
                const { x, y, z } = target.localToWorld(this.projected).project(camera);
                let visible = Math.abs(x) <= 1 && Math.abs(y) <= 1 && Math.abs(z) <= 1;
                for (let node = target; visible && node; node = node.parent)
                    visible = node.visible;
                if (annotation.hidden !== !visible)
                    annotation.hidden = !visible;
                if (visible) {
                    annotation.style.left = (1 + x) * 50 + '%';
                    annotation.style.top = (1 - y) * 50 + '%';
                }
            }
        }
        isEnabled() {
            return this.enabled;
        }
        setCurrent(point, active) {
            for (const element of [point.element, 'target' in point && point.annotation]) {
                if (!element)
                    continue;
                if (active)
                    element.setAttribute('aria-current', 'step');
                else
                    element.removeAttribute('aria-current');
            }
        }
        onElementClick(event) {
            const index = this.pois.findIndex((point) => point.element === event.currentTarget || ('target' in point && point.annotation === event.currentTarget));
            if (index !== -1)
                this.goToPOI(index);
        }
        updatePois(progress) {
            if (this.upcomingIndex === null)
                return;
            this.dispatchEvent({
                type: 'update',
                currentIndex: this.currentIndex,
                upcomingIndex: this.upcomingIndex,
                progress,
            });
        }
        onCameraStart() {
            this.updatePois(0);
        }
        onCameraUpdate(event) {
            this.updatePois(event.progress);
        }
        onCameraEnd() {
            if (this.upcomingIndex === null)
                return;
            this.currentIndex = this.upcomingIndex;
            this.upcomingIndex = null;
        }
        onKey(event) {
            if (event.trigger === 'next') {
                this.nextPOI();
            }
            else if (event.trigger === 'prev') {
                this.prevPOI();
            }
        }
    }

    const defaultProps$1 = {
        wheelThreshold: 15,
        swipeThreshold: 60,
        duration: 1,
        ease: 'power1',
        useKeyboard: true,
    };
    /**
     * Control scheme to transition the camera between specific points (frames) along a path specified through an `AnimationClip`.
     * @remarks
     * Control scheme to transition the camera between specific points (frames) along a path specified through an `AnimationClip`.
     *  A mouse wheel or swipe or keyboard arrow event triggers the camera to smoothly transition from one given frame number to the next.
     *
     *
     * Note: CSS property `touch-action: none` will probably be needed on listener element.
     *
     * See {@link three-story-controls#PathPointsControlsProps} for all properties that can be passed to the constructor.
     *
     * See {@link three-story-controls#PathPointMarker} for POI properties.
     *
     * See {@link three-story-controls#UpdatePOIsEvent} and {@link three-story-controls#ExitPOIsEvent} for emitted event signatures.
     *
     * {@link https://kagawa0710.github.io/three-story-controls/examples/demos/path-points/ | DEMO }
     * @example
     * ```js
     *
     * const pois = [ { frame: 0 }, { frame: 54 } ....]
     * const scene = new Scene()
     * const gltfLoader = new GLTFLoader()
     * let camera, cameraRig, controls
     *
     * gltfLoader.load(cameraPath, (gltf) => {
     *  camera = gltf.cameras[0]
     *  cameraRig = new CameraRig(camera, scene)
     *  cameraRig.setAnimationClip(gltf.animations[0])
     *  cameraRig.setAnimationTime(0)
     *  controls = new PathPointsControls(cameraRig, pois)
     *  controls.enable()
     *  controls.addEventListener('ExitPOIs', (e) => {
     *    // e.exitFrom will be either 'start' or 'end'
     *  })
     *  controls.addEventListener('update', (e) => {
     *    // e.currentIndex will be the index of the starting poi
     *    // e.upcomingIndex will be the index of the upcoming poi
     *    // e.progress will be a number 0-1 indicating progress of the transition
     *  })
     * })
     * ```
     */
    class PathPointsControls extends three.EventDispatcher {
        constructor(cameraRig, pois = [], props = {}) {
            super();
            this.currentIndex = 0;
            this.upcomingIndex = null;
            this.enabled = false;
            this.cameraRig = cameraRig;
            this.pois = pois;
            Object.assign(this, defaultProps$1, props);
            this.wheelAdaptor = new WheelAdaptor({ type: 'discrete', thresholdY: this.wheelThreshold });
            this.swipeAdaptor = new SwipeAdaptor({ thresholdY: this.swipeThreshold });
            if (this.useKeyboard) {
                this.keyboardAdaptor = new KeyboardAdaptor({
                    type: 'discrete',
                    keyMapping: {
                        next: ['ArrowDown', 'ArrowRight'],
                        prev: ['ArrowUp', 'ArrowLeft'],
                    },
                });
                this.onKey = this.onKey.bind(this);
            }
            this.onCameraStart = this.onCameraStart.bind(this);
            this.onCameraUpdate = this.onCameraUpdate.bind(this);
            this.onCameraEnd = this.onCameraEnd.bind(this);
            this.onTrigger = this.onTrigger.bind(this);
        }
        getCurrentIndex() {
            return this.currentIndex;
        }
        enable() {
            if (this.useKeyboard) {
                this.keyboardAdaptor.addEventListener('trigger', this.onKey);
                this.keyboardAdaptor.connect();
            }
            this.wheelAdaptor.addEventListener('trigger', this.onTrigger);
            this.swipeAdaptor.addEventListener('trigger', this.onTrigger);
            this.cameraRig.addEventListener('CameraMoveStart', this.onCameraStart);
            this.cameraRig.addEventListener('CameraMoveUpdate', this.onCameraUpdate);
            this.cameraRig.addEventListener('CameraMoveEnd', this.onCameraEnd);
            this.wheelAdaptor.connect();
            this.swipeAdaptor.connect();
            this.enabled = true;
        }
        disable() {
            if (this.useKeyboard) {
                this.keyboardAdaptor.removeEventListener('trigger', this.onKey);
                this.keyboardAdaptor.disconnect();
            }
            this.wheelAdaptor.removeEventListener('trigger', this.onTrigger);
            this.swipeAdaptor.removeEventListener('trigger', this.onTrigger);
            this.cameraRig.removeEventListener('CameraMoveStart', this.onCameraStart);
            this.cameraRig.removeEventListener('CameraMoveUpdate', this.onCameraUpdate);
            this.cameraRig.removeEventListener('CameraMoveEnd', this.onCameraEnd);
            this.wheelAdaptor.disconnect();
            this.swipeAdaptor.disconnect();
            this.enabled = false;
        }
        update() {
            // nothing to do here
        }
        isEnabled() {
            return this.enabled;
        }
        onKey(event) {
            switch (event.trigger) {
                case 'prev':
                    this.onTrigger({ y: -1 });
                    break;
                case 'next':
                    this.onTrigger({ y: 1 });
                    break;
            }
        }
        onTrigger(event) {
            const index = this.currentIndex + event.y;
            if (index >= this.pois.length) {
                this.dispatchEvent({
                    type: 'ExitPOIs',
                    exitFrom: 'end',
                });
            }
            else if (index < 0) {
                this.dispatchEvent({
                    type: 'ExitPOIs',
                    exitFrom: 'start',
                });
            }
            else {
                this.upcomingIndex = index;
                this.cameraRig.flyToKeyframe(this.pois[this.upcomingIndex].frame, this.duration, this.ease);
            }
        }
        updatePois(progress) {
            this.dispatchEvent({
                type: 'update',
                currentIndex: this.currentIndex,
                upcomingIndex: this.upcomingIndex,
                progress,
            });
        }
        onCameraStart() {
            this.updatePois(0);
        }
        onCameraUpdate(event) {
            this.updatePois(event.progress);
        }
        onCameraEnd() {
            this.currentIndex = this.upcomingIndex;
            this.upcomingIndex = null;
        }
    }

    const defaultProps = {
        panFactor: Math.PI / 20,
        tiltFactor: Math.PI / 20,
        truckFactor: 1,
        pedestalFactor: 1,
        dampingFactor: 0.7,
    };
    /**
     * Control scheme for slight rotation and translation movement in response to mouse movements (designed to be used in conjunction with other control schemes)
     * @remarks
     * Note: CSS property `touch-action: none` will probably be needed on listener element
     *
     * See {@link three-story-controls#ThreeDOFControlsProps} for all properties that can be passed to the constructor.
     *
     * {@link https://kagawa0710.github.io/three-story-controls/examples/demos/scroll-controls/ | DEMO w/ scroll controls}
     *
     * @example
     * ```js
     * const scene = new Scene()
     * const camera = new PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
     * const cameraRig = new CameraRig(camera, scene)
     * const controls = new ThreeDOFControls(cameraRig)
     *
     * controls.enable()
     *
     * // render loop
     * function animate(t) {
     *  controls.update(t)
     * }
     * ```
     */
    class ThreeDOFControls {
        constructor(cameraRig, props = {}) {
            this.enabled = false;
            this.cameraRig = cameraRig;
            Object.assign(this, defaultProps, props);
            this.pointerAdaptor = new PointerAdaptor({
                domElement: props.domElement || document.body,
                dampingFactor: props.dampingFactor || defaultProps.dampingFactor,
            });
            this.onPointerMove = this.onPointerMove.bind(this);
        }
        isEnabled() {
            return this.enabled;
        }
        enable() {
            this.pointerAdaptor.connect();
            this.pointerAdaptor.addEventListener('update', this.onPointerMove);
            this.enabled = true;
        }
        disable() {
            this.pointerAdaptor.disconnect();
            this.pointerAdaptor.removeEventListener('update', this.onPointerMove);
            this.enabled = false;
        }
        update(time) {
            if (this.enabled) {
                this.pointerAdaptor.update(time);
            }
        }
        onPointerMove(event) {
            if (event.pointerCount === 0) {
                this.cameraRig.do(exports.CameraAction.Pan, -event.deltas.x * this.panFactor, exports.RigComponent.Eyes);
                this.cameraRig.do(exports.CameraAction.Tilt, -event.deltas.y * this.tiltFactor, exports.RigComponent.Eyes);
                this.cameraRig.do(exports.CameraAction.Truck, event.deltas.x * this.truckFactor, exports.RigComponent.Eyes);
                this.cameraRig.do(exports.CameraAction.Pedestal, event.deltas.y * this.pedestalFactor, exports.RigComponent.Eyes);
            }
        }
    }

    const defaultCanvasFadeIn = { start: '0%', end: '15%' };
    const defaultCanvasFadeOut = { start: '85%', end: '100%' };
    const supportsScrollDrivenAnimations = () => {
        return typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'view()');
    };
    let styleInjected = false;
    const injectScrollAnimationStyles = () => {
        if (styleInjected)
            return;
        styleInjected = true;
        const style = document.createElement('style');
        style.textContent = `
    @supports (animation-timeline: view()) {
      .scroll-story-caption[data-scroll-driven="true"] {
        animation: scroll-story-caption-reveal 1ms linear both;
        animation-timeline: view(block);
        animation-range: entry 0% exit 100%;
      }

      @keyframes scroll-story-caption-reveal {
        0% { opacity: 0; transform: translateY(20px); }
        15% { opacity: 1; transform: translateY(0); }
        75% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-10px); }
      }
    }
  `;
        document.head.appendChild(style);
    };
    class ScrollStoryControls extends three.EventDispatcher {
        constructor(cameraRig, props) {
            var _a, _b, _c, _d;
            super();
            this.sectionElements = [];
            this.sectionObserver = null;
            this.activeSections = new Set();
            this.cameraRig = cameraRig;
            this.useCSSAnimations = ((_a = props.useCSSAnimations) !== null && _a !== void 0 ? _a : true) && supportsScrollDrivenAnimations();
            if (this.useCSSAnimations) {
                injectScrollAnimationStyles();
            }
            this.sectionElements = this.createSectionElements(props.scrollElement, props.sections);
            this.setupIntersectionObserver(props.sections);
            const scrollActions = this.buildScrollActions(props);
            this.scrollControls = new ScrollControls(cameraRig, {
                scrollElement: props.scrollElement,
                dampingFactor: (_b = props.dampingFactor) !== null && _b !== void 0 ? _b : 0.1,
                startOffset: (_c = props.startOffset) !== null && _c !== void 0 ? _c : '-50vh',
                endOffset: (_d = props.endOffset) !== null && _d !== void 0 ? _d : '-50vh',
                scrollActions,
                ease: props.ease,
                easeSegments: props.easeSegments,
            });
        }
        enable() {
            this.scrollControls.enable();
        }
        disable() {
            this.scrollControls.disable();
        }
        update(time) {
            this.scrollControls.update();
        }
        getSectionElement(id) {
            return this.sectionElements.find((el) => el.id === id);
        }
        getActiveSections() {
            return Array.from(this.activeSections);
        }
        dispose() {
            if (this.sectionObserver) {
                this.sectionObserver.disconnect();
                this.sectionObserver = null;
            }
        }
        setupIntersectionObserver(sections) {
            this.sectionObserver = new IntersectionObserver((entries) => {
                for (const entry of entries) {
                    const el = entry.target;
                    const index = this.sectionElements.indexOf(el);
                    if (index === -1)
                        continue;
                    const sectionId = sections[index].id;
                    if (entry.isIntersecting && entry.intersectionRatio > 0.3) {
                        if (!this.activeSections.has(sectionId)) {
                            this.activeSections.add(sectionId);
                            this.dispatchEvent({
                                type: 'sectionactive',
                                sectionId,
                                index,
                            });
                        }
                    }
                    else {
                        if (this.activeSections.has(sectionId)) {
                            this.activeSections.delete(sectionId);
                            this.dispatchEvent({
                                type: 'sectioninactive',
                                sectionId,
                                index,
                            });
                        }
                    }
                }
            }, {
                threshold: [0, 0.1, 0.3, 0.5, 0.7, 1.0],
                rootMargin: '-10% 0px -10% 0px',
            });
            this.sectionElements.forEach((el) => {
                this.sectionObserver.observe(el);
            });
        }
        createSectionElements(scrollElement, sections) {
            return sections.map((section) => {
                var _a, _b, _c, _d, _e, _f;
                const el = document.createElement('div');
                el.id = section.id;
                el.classList.add('scroll-story-caption');
                if (section.className)
                    el.classList.add(section.className);
                el.innerHTML = section.content;
                el.style.position = 'absolute';
                el.style.top = section.position;
                el.style.width = (_a = section.width) !== null && _a !== void 0 ? _a : '320px';
                el.style.padding = (_b = section.padding) !== null && _b !== void 0 ? _b : '1.5rem';
                el.style.backgroundColor = (_c = section.backgroundColor) !== null && _c !== void 0 ? _c : 'rgba(0,0,0,0.8)';
                el.style.borderRadius = (_d = section.borderRadius) !== null && _d !== void 0 ? _d : '4px';
                el.style.color = (_e = section.color) !== null && _e !== void 0 ? _e : 'white';
                if (this.useCSSAnimations) {
                    el.dataset.scrollDriven = 'true';
                }
                else {
                    el.style.opacity = '0';
                }
                const offset = (_f = section.offset) !== null && _f !== void 0 ? _f : '10vw';
                switch (section.placement) {
                    case 'left':
                        el.style.left = offset;
                        break;
                    case 'right':
                        el.style.right = offset;
                        break;
                    case 'centre':
                        el.style.left = '50%';
                        el.style.transform = 'translateX(-50%)';
                        break;
                }
                scrollElement.appendChild(el);
                return el;
            });
        }
        buildScrollActions(props) {
            var _a, _b, _c, _d, _e;
            const actions = [];
            const fadeIn = (_a = props.canvasFadeIn) !== null && _a !== void 0 ? _a : defaultCanvasFadeIn;
            const fadeOut = (_b = props.canvasFadeOut) !== null && _b !== void 0 ? _b : defaultCanvasFadeOut;
            const canvasEl = props.canvasElement;
            if (canvasEl) {
                actions.push({
                    start: fadeIn.start,
                    end: fadeIn.end,
                    callback: (p) => {
                        canvasEl.style.opacity = String(p);
                    },
                    startPx: 0,
                    endPx: 0,
                    bufferedStartPx: 0,
                    bufferedEndPx: 0,
                });
                actions.push({
                    start: fadeOut.start,
                    end: fadeOut.end,
                    callback: (p) => {
                        canvasEl.style.opacity = String(1 - p);
                    },
                    startPx: 0,
                    endPx: 0,
                    bufferedStartPx: 0,
                    bufferedEndPx: 0,
                });
            }
            if (this.useCSSAnimations) {
                return actions;
            }
            const sections = props.sections;
            const totalSections = sections.length;
            if (totalSections === 0)
                return actions;
            for (let i = 0; i < totalSections; i++) {
                const el = this.sectionElements[i];
                const posPercent = parseFloat(sections[i].position);
                const fadeRange = (_c = sections[i].fadeInRange) !== null && _c !== void 0 ? _c : 5;
                const sectionFadeIn = `${Math.max(0, posPercent - fadeRange)}%`;
                const sectionPeak = `${posPercent}%`;
                const nextPosPercent = i < totalSections - 1 ? parseFloat(sections[i + 1].position) : 100;
                const fadeOutStartProp = (_d = sections[i].fadeOutStart) !== null && _d !== void 0 ? _d : 0.4;
                const fadeOutEndProp = (_e = sections[i].fadeOutEnd) !== null && _e !== void 0 ? _e : 0.6;
                const sectionFadeOut = `${posPercent + (nextPosPercent - posPercent) * fadeOutStartProp}%`;
                const sectionGone = `${posPercent + (nextPosPercent - posPercent) * fadeOutEndProp}%`;
                actions.push({
                    start: sectionFadeIn,
                    end: sectionPeak,
                    callback: (p) => {
                        el.style.opacity = String(p);
                    },
                    startPx: 0,
                    endPx: 0,
                    bufferedStartPx: 0,
                    bufferedEndPx: 0,
                });
                actions.push({
                    start: sectionFadeOut,
                    end: sectionGone,
                    callback: (p) => {
                        el.style.opacity = String(1 - p);
                    },
                    startPx: 0,
                    endPx: 0,
                    bufferedStartPx: 0,
                    bufferedEndPx: 0,
                });
            }
            return actions;
        }
    }

    function styleInject(css, ref) {
      if ( ref === void 0 ) ref = {};
      var insertAt = ref.insertAt;

      if (typeof document === 'undefined') { return; }

      var head = document.head || document.getElementsByTagName('head')[0];
      var style = document.createElement('style');
      style.type = 'text/css';

      if (insertAt === 'top') {
        if (head.firstChild) {
          head.insertBefore(style, head.firstChild);
        } else {
          head.appendChild(style);
        }
      } else {
        head.appendChild(style);
      }

      if (style.styleSheet) {
        style.styleSheet.cssText = css;
      } else {
        style.appendChild(document.createTextNode(css));
      }
    }

    var css_248z = ".tb-ch {\n  --helper-line: #425571;\n  --helper-accent: #ffcd82;\n  position: fixed;\n  inset: 0 auto 0 0;\n  z-index: 99999;\n  width: min(360px, calc(100vw - 72px));\n  display: flex;\n  flex-direction: column;\n  background: #142135;\n  color: #f0f5ff;\n  color-scheme: dark;\n  font: 14px/1.5 system-ui, sans-serif;\n  border-right: 1px solid var(--helper-line);\n  box-sizing: border-box;\n}\n\n  .tb-ch.collapsed {\n    transform: translateX(-100%);\n  }\n\n  .tb-ch.collapsed :not(.btn-round) {\n    visibility: hidden;\n  }\n\n  .tb-ch * {\n    box-sizing: border-box;\n  }\n\n  .tb-ch button, .tb-ch input, .tb-ch select {\n    padding: 8px;\n    font: inherit;\n    color: inherit;\n    background: #101928;\n    border-radius: 7px;\n    border: 1px solid var(--helper-line);\n    accent-color: var(--helper-accent);\n  }\n\n  .tb-ch button {\n    cursor: pointer;\n    min-height: 38px;\n  }\n\n  .tb-ch button:disabled {\n    opacity: 0.5;\n    cursor: default;\n  }\n\n  .tb-ch button:enabled:hover {\n    border-color: var(--helper-accent);\n  }\n\n  .tb-ch :focus-visible {\n    outline: 2px solid var(--helper-accent);\n    outline-offset: 1px;\n  }\n\n  .tb-ch .btn-round {\n    width: 44px;\n    height: 44px;\n    font-size: 24px;\n    line-height: 1;\n    position: absolute;\n    right: -56px;\n    bottom: 16px;\n  }\n\n  .tb-ch .btn-round.collapse {\n      bottom: 68px;\n    }\n\n  .tb-ch .add, .tb-ch .play {\n    color: #101928;\n    background: var(--helper-accent);\n    border-color: transparent;\n    font-weight: 650;\n  }\n\n  .tb-ch .add:enabled:hover, .tb-ch .play:enabled:hover {\n      background: #ffdfb0;\n    }\n\n  .tb-ch .controls {\n    border-top: 1px solid var(--helper-line);\n    padding: 16px;\n    display: grid;\n    grid-template-columns: 1fr 1fr;\n    gap: 8px;\n  }\n\n  .tb-ch input[type='range'] {\n    width: 100%;\n    grid-column: 1 / -1;\n    padding: 0;\n    margin: 4px 0;\n  }\n\n  .tb-ch .play {\n    grid-column: 1 / -1;\n    grid-row: 1;\n  }\n\n  .tb-ch .controls {\n    max-height: 55%;\n    overflow: auto;\n  }\n\n  .tb-ch .slider-row, .tb-ch .control-group, .tb-ch .param-row, .tb-ch details {\n    grid-column: 1 / -1;\n  }\n\n  .tb-ch .slider-row, .tb-ch .control-group, .tb-ch .param-row {\n    display: flex;\n    gap: 8px;\n    align-items: center;\n  }\n\n  .tb-ch .slider-row input[type='range'], .tb-ch .control-group input[type='range'], .tb-ch .param-row input[type='range'] { flex: 1; min-width: 0 }\n\n  .tb-ch .slider-row input[type='number'], .tb-ch .control-group input[type='number'], .tb-ch .param-row input[type='number'] { width: 76px }\n\n  .tb-ch details > * { margin-block: 4px }\n\n  .tb-ch summary { cursor: pointer }\n\n  .tb-ch .import, .tb-ch .export-images {\n    grid-row: 3;\n  }\n\n  .tb-ch .pois {\n    flex: 1;\n    overflow: auto;\n    padding: 20px;\n    scrollbar-color: var(--helper-line) #142135;\n  }\n\n  .tb-ch .poi {\n    margin-top: 16px;\n  }\n\n  .tb-ch .poi h2 {\n      font: 600 14px/1.5 system-ui, sans-serif;\n      color: var(--helper-accent);\n      margin: 0 0 10px;\n    }\n\n  .tb-ch .poi .wrapper {\n      display: flex;\n      gap: 10px;\n    }\n\n  .tb-ch .poi img {\n      width: 100%;\n      min-width: 0;\n      object-fit: contain;\n      border-radius: 7px;\n      background: #101928;\n    }\n\n  .tb-ch .poi .poi-controls {\n      display: grid;\n      gap: 4px;\n    }\n\n  .tb-ch .poi .poi-controls button { width: 38px }\n\n  .tb-ch .poi .poi-params {\n      display: grid;\n      grid-template-columns: 1fr 1fr;\n      align-items: center;\n      gap: 6px;\n      margin-top: 10px;\n    }\n\n  .tb-ch .poi input, .tb-ch .poi select {\n      width: 100%;\n      min-width: 0;\n    }\n\n  .tb-ch .helper-heading {\n    font-weight: 650;\n    font-size: 20px;\n    padding: 20px 20px 0;\n  }\n\n  .tb-ch .helper-empty {\n    color: #bacbdc;\n    margin: 0;\n  }\n";
    styleInject(css_248z);

    const easeFunctions = ['none', 'power1', 'power2', 'power3', 'power4', 'sine', 'expo', 'circ'];
    const scrollEaseFunctions = {
        linear: Easings.linear,
        easeInQuad: Easings.easeInQuad,
        easeOutQuad: Easings.easeOutQuad,
        easeInOutQuad: Easings.easeInOutQuad,
        easeInCubic: Easings.easeInCubic,
        easeOutCubic: Easings.easeOutCubic,
        easeInOutCubic: Easings.easeInOutCubic,
    };
    function drawEasingCurve(canvas, easeFn) {
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        const w = canvas.width;
        const h = canvas.height;
        const padding = 8;
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.strokeRect(padding, padding, w - padding * 2, h - padding * 2);
        ctx.beginPath();
        ctx.strokeStyle = '#6cf';
        ctx.lineWidth = 2;
        const steps = 100;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const v = easeFn(t);
            const x = padding + t * (w - padding * 2);
            const y = h - padding - v * (h - padding * 2);
            if (i === 0)
                ctx.moveTo(x, y);
            else
                ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    const DOMClass = {
        visit: 'visit',
        remove: 'remove',
        duration: 'duration',
        ease: 'ease',
        fov: 'fov',
        fovRange: 'fov-range',
        moveUp: 'move-up',
        moveDown: 'move-down',
    };
    /**
     * A helper tool for creating camera animation paths and/or choosing camera look-at positions for points of interest in a scene
     *
     * @remarks
     * A helper tool for creating camera animation paths and/or choosing camera look-at positions for points of interest in a scene.
     *
     * The `CameraHelper` can be set up with any scene along with {@link three-story-controls#FreeMovementControls | FreeMovementControls}.
     *
     * It renders as an overlay with functionality to add/remove/reorders points of interest, and create an animation path between them.
     *  Each saved camera position is displayed with an image on the `CameraHelper` panel.
     *
     * The data can be exported as a JSON file that can then be used with different control schemes.
     *
     * {@link https://kagawa0710.github.io/three-story-controls/examples/demos/camera-helper | DEMO }
     *
     * @example
     * Here's an example of initializing the CameraHelper
     * ```js
     * const scene = new Scene()
     * const camera = new PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
     * const cameraRig = new CameraRig(camera, scene)
     * const controls = new FreeMovementControls(cameraRig)
     *
     * controls.enable()
     *
     * const cameraHelper = new CameraHelper(rig, controls, renderer.domElement)
     *
     * // Render loop
     * // To allow for capturing an image of the canvas,
     * // it's important to update the CameraHelper after the scene is rendered,
     * // but before requesting the animation frame
     * function render(t) {
     *   controls.update(t)
     *   renderer.render(scene, camera)
     *   cameraHelper.update(t)
     *   window.requestAnimationFrame(render)
     * }
     *
     * render()
     * ```
     *
     *
     *
     * The following examples demonstrate using the exported data. Note: Depending on your setup, you may need to change the .json extension to .js and prepend the text with `export default` such that you can import it as javascript
     *
     * @example
     * Here's an example using the exported JSON data with ScrollControls.
     * ```javascript
     * import * as cameraData from 'camera-control.json'
     * const scene = new Scene()
     * const gltfLoader = new GLTFLoader()
     * const camera = new PerspectiveCamera()
     * const cameraRig = new CameraRig(camera, scene)
     *
     * // Parse the JSON animation clip
     * cameraRig.setAnimationClip(AnimationClip.parse(cameraData.animationClip))
     * cameraRig.setAnimationTime(0)
     *
     * const controls = new ScrollControls(cameraRig, {
     *  scrollElement: document.querySelector('.scroller'),
     * })
     *
     * controls.enable()
     *
     * function render(t) {
     *   window.requestAnimationFrame(render)
     *   if (rig.hasAnimation) {
     *     controls.update(t)
     *   }
     *   renderer.render(scene, camera)
     * }
     * ```
     *
     * @example
     * Here's an example using the exported data with Story Point controls
     * ```javascript
     * import * as cameraData from 'camera-control.json'
     * const scene = new Scene()
     * const gltfLoader = new GLTFLoader()
     * const camera = new PerspectiveCamera()
     * const cameraRig = new CameraRig(camera, scene)
     *
     * // Format the exported data to create three.js Vector and Quaternions
     * const pois = cameraData.pois.map((poi, i) => {
     *   return {
     *     position: new Vector3(...poi.position),
     *     quaternion: new Quaternion(...poi.quaternion),
     *     duration: poi.duration,
     *     ease: poi.ease,
     *   }
     * })
     *
     * const controls = new StoryPointsControls(rig, pois)
     * controls.enable()
     *
     * function render(t) {
     *   window.requestAnimationFrame(render)
     *   controls.update(t)
     *   renderer.render(scene, camera)
     * }
     * ```
     */
    class CameraHelper {
        constructor(rig, controls, canvas, canvasParent) {
            this.useSlerp = true;
            this.scrollPreviewMode = false;
            this.scrollAutoPlaying = false;
            this.scrollAutoPlayDuration = 5000;
            this.scrollEase = Easings.linear;
            this.scrollEaseName = 'linear';
            this.rig = rig;
            this.controls = controls;
            this.canvas = canvas;
            this.pois = [];
            this.currentIndex = null;
            this.doCapture = false;
            this.isPlaying = false;
            this.initUI(canvasParent);
            this.render();
        }
        capture() {
            this.doCapture = true;
        }
        update(time) {
            if (this.doCapture) {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = 640;
                canvas.height = 360;
                ctx.drawImage(this.canvas, 0, 0, canvas.width, canvas.height);
                const image = canvas.toDataURL();
                this.addPoi(image);
                this.doCapture = false;
            }
            if (this.isPlaying) {
                if (!this.playStartTime) {
                    this.playStartTime = time;
                    this.controls.disable();
                    this.rig.packTransform();
                }
                const t = (time - this.playStartTime) / 1000;
                this.rig.setAnimationTime(t);
                const progress = Math.min(t / this.animationClip.duration, 1);
                if (this.scrollSlider)
                    this.scrollSlider.value = String(progress * 1000);
                if (this.sliderLabel)
                    this.sliderLabel.textContent = `${Math.round(progress * 100)}%`;
                if (t > this.animationClip.duration) {
                    this.isPlaying = false;
                    this.playStartTime = null;
                    this.controls.enable();
                    this.rig.unpackTransform();
                }
            }
            if (this.scrollAutoPlaying) {
                if (!this.scrollAutoPlayStart) {
                    this.scrollAutoPlayStart = time;
                    this.controls.disable();
                    this.rig.packTransform();
                }
                const elapsed = time - this.scrollAutoPlayStart;
                const progress = Math.min(elapsed / this.scrollAutoPlayDuration, 1);
                const easedProgress = this.scrollEase(progress);
                this.rig.setAnimationPercentage(easedProgress);
                if (this.scrollSlider)
                    this.scrollSlider.value = String(progress * 1000);
                if (this.sliderLabel)
                    this.sliderLabel.textContent = `${Math.round(progress * 100)}%`;
                if (progress >= 1) {
                    this.scrollAutoPlaying = false;
                    this.scrollAutoPlayStart = null;
                    this.controls.enable();
                    this.rig.unpackTransform();
                }
            }
        }
        getCurrentFov() {
            if (this.rig.camera instanceof three.PerspectiveCamera) {
                return this.rig.camera.fov;
            }
            return 60;
        }
        addPoi(image) {
            this.pois.push(Object.assign(Object.assign({}, this.rig.getWorldCoordinates()), { duration: 1, ease: 'power1', fov: this.getCurrentFov(), image }));
            this.currentIndex = this.pois.length - 1;
            this.createClip();
            this.render();
        }
        updatePoi(index, props) {
            this.pois[index] = Object.assign(Object.assign({}, this.pois[index]), props);
        }
        movePoi(index, direction) {
            if (index + direction >= 0 && index + direction < this.pois.length) {
                const temp = this.pois[index];
                this.pois[index] = this.pois[index + direction];
                this.pois[index + direction] = temp;
                this.render();
            }
        }
        removePoi(index) {
            this.pois.splice(index, 1);
            this.render();
        }
        goToPoi(index) {
            const poi = this.pois[index];
            this.rig.flyTo(poi.position, poi.quaternion, poi.duration, poi.ease, this.useSlerp);
        }
        createClip() {
            if (this.pois.length > 0) {
                const times = [];
                const positionValues = [];
                const quaternionValues = [];
                const fovValues = [];
                const tmpPosition = new three.Vector3();
                const tmpQuaternion = new three.Quaternion();
                const framesPerPoi = 10;
                let tweenStartTime = 0;
                const defaultFov = this.getCurrentFov();
                if (!this.pois[0].quaternion.isQuaternion && !this.pois[0].position.isVector3) {
                    for (let i = 0; i < this.pois.length; i++) {
                        const p = this.pois[i];
                        p.quaternion = new three.Quaternion(p.quaternion[0], p.quaternion[1], p.quaternion[2], p.quaternion[3]);
                        p.position = new three.Vector3(p.position[0], p.position[1], p.position[2]);
                        if (p.fov == null)
                            p.fov = defaultFov;
                    }
                }
                for (let i = 0; i < this.pois.length - 1; i++) {
                    const p1 = this.pois[i];
                    const p2 = this.pois[i + 1];
                    const values = {
                        px: p1.position.x,
                        py: p1.position.y,
                        pz: p1.position.z,
                        qx: p1.quaternion.x,
                        qy: p1.quaternion.y,
                        qz: p1.quaternion.z,
                        qw: p1.quaternion.w,
                        fov: p1.fov,
                        slerpAmount: 0,
                    };
                    const target = {
                        px: p2.position.x,
                        py: p2.position.y,
                        pz: p2.position.z,
                        qx: p2.quaternion.x,
                        qy: p2.quaternion.y,
                        qz: p2.quaternion.z,
                        qw: p2.quaternion.w,
                        fov: p2.fov,
                        slerpAmount: 1,
                        duration: p2.duration,
                        ease: p2.ease,
                    };
                    const tween = gsap__default.default.to(values, target);
                    for (let j = 0; j < framesPerPoi; j++) {
                        const lerpAmount = p2.duration * (j / framesPerPoi);
                        times.push(tweenStartTime + lerpAmount);
                        tween.seek(lerpAmount);
                        if (this.useSlerp) {
                            tmpQuaternion.slerpQuaternions(p1.quaternion, p2.quaternion, values.slerpAmount);
                        }
                        else {
                            tmpQuaternion.set(values.qx, values.qy, values.qz, values.qw);
                        }
                        tmpPosition.set(values.px, values.py, values.pz);
                        tmpQuaternion.toArray(quaternionValues, quaternionValues.length);
                        tmpPosition.toArray(positionValues, positionValues.length);
                        fovValues.push(values.fov);
                    }
                    tweenStartTime += p2.duration;
                }
                const last = this.pois[this.pois.length - 1];
                last.quaternion.toArray(quaternionValues, quaternionValues.length);
                last.position.toArray(positionValues, positionValues.length);
                fovValues.push(last.fov);
                times.push(tweenStartTime);
                const tracks = [
                    new three.VectorKeyframeTrack('Translation.position', times, positionValues),
                    new three.QuaternionKeyframeTrack('Rotation.quaternion', times, quaternionValues),
                    new three.NumberKeyframeTrack('Fov.fov', times, fovValues),
                ];
                this.animationClip = new three.AnimationClip(null, tweenStartTime, tracks);
                this.rig.setAnimationClip(this.animationClip);
            }
        }
        scrubClip(amount) {
            if (this.pois.length > 0) {
                const easedAmount = this.scrollEase(amount);
                this.rig.setAnimationPercentage(easedAmount);
                if (this.sliderLabel)
                    this.sliderLabel.textContent = `${Math.round(amount * 100)}%`;
            }
        }
        exportStoryConfig() {
            if (this.pois.length === 0)
                return;
            const config = {
                version: 1,
                scroll: {
                    height: '600vh',
                    dampingFactor: 0.1,
                    startOffset: '-50vh',
                    endOffset: '-50vh',
                    ease: this.scrollEaseName !== 'linear' ? this.scrollEaseName : undefined,
                },
                transitions: {
                    canvasFadeIn: { start: '0%', end: '15%' },
                    canvasFadeOut: { start: '85%', end: '100%' },
                },
                sections: this.pois.map((poi, i) => ({
                    id: `section-${i + 1}`,
                    content: `<p>Section ${i + 1}</p>`,
                    position: `${Math.round((i / (this.pois.length - 1 || 1)) * 80 + 10)}%`,
                    placement: i % 2 === 0 ? 'left' : 'right',
                })),
            };
            const data = 'text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(config, null, 2));
            const a = document.createElement('a');
            a.href = 'data:' + data;
            a.download = 'story-config.json';
            document.body.appendChild(a);
            a.click();
            a.remove();
        }
        playClip() {
            if (this.pois.length > 0) {
                this.isPlaying = true;
            }
        }
        import() {
            if (this.fileInput) {
                this.fileInput.click();
                const reader = new FileReader();
                this.fileInput.onchange = () => {
                    const file = this.fileInput.files[0];
                    if (!file)
                        return;
                    this.fileInput.value = '';
                    reader.onload = () => {
                        try {
                            const { pois } = JSON.parse(String(reader.result));
                            if (!Array.isArray(pois) || !pois.length)
                                throw Error();
                            for (const poi of pois) {
                                if (!Array.isArray(poi.position) ||
                                    poi.position.length !== 3 ||
                                    !Array.isArray(poi.quaternion) ||
                                    poi.quaternion.length !== 4 ||
                                    ![...poi.position, ...poi.quaternion, poi.duration].every(Number.isFinite) ||
                                    typeof poi.ease !== 'string')
                                    throw Error();
                            }
                            this.pois = pois;
                            this.createClip();
                            this.render();
                        }
                        catch (_a) {
                            window.alert('Choose a camera path JSON file exported by Camera Helper.');
                        }
                    };
                    reader.readAsText(file);
                };
            }
        }
        export({ draft }) {
            if (this.pois.length > 0) {
                const jsondata = {};
                jsondata.pois = this.pois.map((poi) => {
                    const position = [poi.position.x, poi.position.y, poi.position.z];
                    const quaternion = [poi.quaternion.x, poi.quaternion.y, poi.quaternion.z, poi.quaternion.w];
                    const obj = {
                        position,
                        quaternion,
                        duration: poi.duration,
                        ease: poi.ease,
                        fov: poi.fov,
                    };
                    if (draft) {
                        obj.image = poi.image;
                    }
                    return obj;
                });
                if (this.animationClip) {
                    jsondata.animationClip = three.AnimationClip.toJSON(this.animationClip);
                }
                const data = 'text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(jsondata));
                const a = document.createElement('a');
                a.href = 'data:' + data;
                a.download = `camera-data${draft ? '-draft' : ''}.json`;
                document.body.appendChild(a);
                a.click();
                a.remove();
            }
        }
        exportImages() {
            const link = document.createElement('a');
            document.body.appendChild(link);
            this.pois.forEach((poi, index) => {
                if (!poi.image)
                    return;
                link.href = poi.image;
                link.download = `camera-poi-${index}.png`;
                link.click();
            });
            link.remove();
        }
        // ui
        initUI(canvasParent) {
            this.drawer = document.createElement('div');
            this.drawer.classList.add('tb-ch');
            const btnAdd = document.createElement('button');
            btnAdd.classList.add('btn-round', 'add');
            btnAdd.innerText = '+';
            btnAdd.title = 'Add current view';
            btnAdd.setAttribute('aria-label', btnAdd.title);
            btnAdd.onclick = this.capture.bind(this);
            this.collapseBtn = document.createElement('button');
            this.collapseBtn.classList.add('btn-round', 'collapse');
            this.collapseBtn.innerText = '‹';
            this.collapseBtn.setAttribute('aria-label', 'Toggle camera settings');
            this.collapseBtn.setAttribute('aria-expanded', 'true');
            this.collapseBtn.onclick = this.collapse.bind(this);
            const controlWrapper = document.createElement('div');
            controlWrapper.classList.add('controls');
            this.fileInput = document.createElement('input');
            this.fileInput.type = 'file';
            this.fileInput.id = 'import';
            this.fileInput.accept = 'application/json';
            this.fileInput.style.display = 'none';
            this.btnImport = document.createElement('button');
            this.btnImport.classList.add('btn-text', 'import');
            this.btnImport.innerText = 'Import JSON';
            this.btnImport.onclick = this.import.bind(this);
            const btnExportImages = document.createElement('button');
            btnExportImages.classList.add('btn-text', 'export');
            btnExportImages.innerText = 'Export draft';
            btnExportImages.onclick = this.export.bind(this, { draft: true });
            const btnExport = document.createElement('button');
            btnExport.classList.add('btn-text', 'export');
            btnExport.innerText = 'Export JSON';
            btnExport.onclick = this.export.bind(this, { draft: false });
            const bntExportImages = document.createElement('button');
            bntExportImages.classList.add('btn-text', 'export-images');
            bntExportImages.innerHTML = 'Export images';
            bntExportImages.onclick = this.exportImages.bind(this);
            const btnPlay = document.createElement('button');
            btnPlay.classList.add('btn-text', 'play');
            btnPlay.innerText = 'Play path';
            btnPlay.onclick = this.playClip.bind(this);
            this.btnScrollAutoPlay = document.createElement('button');
            this.btnScrollAutoPlay.classList.add('btn-action');
            this.btnScrollAutoPlay.textContent = 'Auto-scroll';
            this.btnScrollAutoPlay.title = 'Animate 0% to 100%';
            this.btnScrollAutoPlay.style.display = 'none';
            this.btnScrollAutoPlay.onclick = () => {
                if (this.pois.length > 0 && !this.scrollAutoPlaying) {
                    this.scrollAutoPlaying = true;
                    this.scrollAutoPlayStart = null;
                }
            };
            const scrollPreviewToggle = document.createElement('label');
            scrollPreviewToggle.classList.add('scroll-preview-toggle');
            const scrollPreviewCheckbox = document.createElement('input');
            scrollPreviewCheckbox.type = 'checkbox';
            scrollPreviewCheckbox.onchange = () => {
                this.scrollPreviewMode = scrollPreviewCheckbox.checked;
                if (this.scrollPreviewMode) {
                    this.controls.disable();
                    this.rig.packTransform();
                    this.btnScrollAutoPlay.style.display = '';
                }
                else {
                    this.controls.enable();
                    this.rig.unpackTransform();
                    this.btnScrollAutoPlay.style.display = 'none';
                }
            };
            scrollPreviewToggle.append(scrollPreviewCheckbox, document.createTextNode(' Scroll preview'));
            const playGroup = document.createElement('div');
            playGroup.className = 'control-group';
            playGroup.append(this.btnScrollAutoPlay, scrollPreviewToggle);
            const sliderRow = document.createElement('div');
            sliderRow.classList.add('slider-row');
            this.scrollSlider = document.createElement('input');
            this.scrollSlider.type = 'range';
            this.scrollSlider.min = '0';
            this.scrollSlider.max = '1000';
            this.scrollSlider.step = '0.1';
            this.scrollSlider.value = '0';
            this.sliderLabel = document.createElement('span');
            this.sliderLabel.classList.add('slider-label');
            this.sliderLabel.textContent = '0%';
            const updateTime = this.scrubClip.bind(this);
            this.scrollSlider.onmousedown = () => this.rig.packTransform();
            this.scrollSlider.ontouchstart = () => this.rig.packTransform();
            this.scrollSlider.onmouseup = () => {
                if (!this.scrollPreviewMode)
                    this.rig.unpackTransform();
            };
            this.scrollSlider.ontouchend = () => {
                if (!this.scrollPreviewMode)
                    this.rig.unpackTransform();
            };
            this.scrollSlider.oninput = (e) => updateTime(parseInt(e.target.value) / 1000);
            sliderRow.append(this.scrollSlider, this.sliderLabel);
            const easeGroup = document.createElement('div');
            easeGroup.classList.add('control-group');
            const easeLabel = document.createElement('label');
            easeLabel.textContent = 'Scroll ease';
            easeLabel.style.fontSize = '0.7rem';
            easeLabel.style.color = '#999';
            easeLabel.style.flexShrink = '0';
            const scrollEaseSelect = document.createElement('select');
            scrollEaseSelect.classList.add('btn-action');
            scrollEaseSelect.style.flex = '1';
            Object.keys(scrollEaseFunctions).forEach((name) => {
                const op = document.createElement('option');
                op.value = name;
                op.textContent = name;
                op.selected = name === this.scrollEaseName;
                scrollEaseSelect.appendChild(op);
            });
            scrollEaseSelect.onchange = () => {
                var _a;
                this.scrollEaseName = scrollEaseSelect.value;
                this.scrollEase = (_a = scrollEaseFunctions[this.scrollEaseName]) !== null && _a !== void 0 ? _a : Easings.linear;
                drawEasingCurve(this.easeCurveCanvas, this.scrollEase);
            };
            easeGroup.append(easeLabel, scrollEaseSelect);
            this.easeCurveCanvas = document.createElement('canvas');
            this.easeCurveCanvas.width = 300;
            this.easeCurveCanvas.height = 80;
            this.easeCurveCanvas.style.width = '100%';
            this.easeCurveCanvas.style.height = '50px';
            this.easeCurveCanvas.style.borderRadius = '4px';
            this.easeCurveCanvas.style.background = '#1a1a1e';
            drawEasingCurve(this.easeCurveCanvas, this.scrollEase);
            const speedGroup = document.createElement('div');
            speedGroup.classList.add('slider-row');
            const speedLabel = document.createElement('label');
            speedLabel.textContent = 'Speed';
            speedLabel.style.fontSize = '0.7rem';
            speedLabel.style.color = '#999';
            speedLabel.style.flexShrink = '0';
            const speedSlider = document.createElement('input');
            speedSlider.type = 'range';
            speedSlider.min = '1000';
            speedSlider.max = '20000';
            speedSlider.step = '500';
            speedSlider.value = String(this.scrollAutoPlayDuration);
            const speedValueLabel = document.createElement('span');
            speedValueLabel.classList.add('slider-label');
            speedValueLabel.textContent = `${this.scrollAutoPlayDuration / 1000}s`;
            speedSlider.oninput = () => {
                this.scrollAutoPlayDuration = parseInt(speedSlider.value);
                speedValueLabel.textContent = `${this.scrollAutoPlayDuration / 1000}s`;
            };
            speedGroup.append(speedLabel, speedSlider, speedValueLabel);
            const storyConfigGroup = document.createElement('div');
            storyConfigGroup.classList.add('control-group');
            const btnExportStoryConfig = document.createElement('button');
            btnExportStoryConfig.classList.add('btn-action');
            btnExportStoryConfig.textContent = 'Story Config';
            btnExportStoryConfig.title = 'Export full story config JSON';
            btnExportStoryConfig.onclick = this.exportStoryConfig.bind(this);
            storyConfigGroup.append(btnExportStoryConfig);
            const preview = document.createElement('details');
            const summary = document.createElement('summary');
            summary.textContent = 'Scroll preview settings';
            preview.append(summary, playGroup, easeGroup, this.easeCurveCanvas, speedGroup, storyConfigGroup);
            this.scrollSlider.setAttribute('aria-label', 'Camera path progress');
            this.domList = document.createElement('div');
            this.domList.classList.add('pois');
            this.domList.onclick = this.handleEvents.bind(this);
            this.domList.onchange = this.handleEvents.bind(this);
            this.domList.oninput = (event) => {
                if (event.target.type === 'range')
                    this.handleEvents(event);
            };
            controlWrapper.append(this.fileInput, this.btnImport, btnPlay, sliderRow, preview, bntExportImages, btnExportImages, btnExport);
            const heading = document.createElement('div');
            heading.className = 'helper-heading';
            heading.textContent = 'Camera path';
            this.drawer.append(btnAdd, this.collapseBtn, heading, this.domList, controlWrapper);
            const parent = canvasParent || document.body;
            parent.append(this.drawer);
        }
        handleEvents(event) {
            const index = event.target.dataset.index;
            if (index) {
                if (event.target.classList.contains(DOMClass.visit)) {
                    this.goToPoi(parseInt(index));
                }
                else if (event.target.classList.contains(DOMClass.remove)) {
                    this.removePoi(parseInt(index));
                }
                else if (event.target.classList.contains(DOMClass.duration)) {
                    this.updatePoi(parseInt(index), { duration: parseFloat(event.target.value) });
                }
                else if (event.target.classList.contains(DOMClass.ease)) {
                    this.updatePoi(parseInt(index), { ease: event.target.value });
                }
                else if (event.target.classList.contains(DOMClass.fov)) {
                    const fov = parseFloat(event.target.value);
                    this.updatePoi(parseInt(index), { fov });
                    const card = event.target.closest('.poi');
                    if (card) {
                        const rangeInput = card.querySelector(`.${DOMClass.fovRange}`);
                        if (rangeInput && rangeInput !== event.target)
                            rangeInput.value = String(fov);
                        const numInput = card.querySelector(`input.${DOMClass.fov}[type="number"]`);
                        if (numInput && numInput !== event.target)
                            numInput.value = String(fov);
                    }
                }
                else if (event.target.classList.contains(DOMClass.fovRange)) {
                    const fov = parseFloat(event.target.value);
                    this.updatePoi(parseInt(index), { fov });
                    const card = event.target.closest('.poi');
                    if (card) {
                        const numInput = card.querySelector(`input.${DOMClass.fov}[type="number"]`);
                        if (numInput)
                            numInput.value = String(fov);
                    }
                }
                else if (event.target.classList.contains(DOMClass.moveUp)) {
                    this.movePoi(parseInt(index), -1);
                }
                else if (event.target.classList.contains(DOMClass.moveDown)) {
                    this.movePoi(parseInt(index), 1);
                }
                this.createClip();
            }
        }
        collapse() {
            const collapsed = this.drawer.classList.toggle('collapsed');
            this.collapseBtn.setAttribute('aria-expanded', String(!collapsed));
            this.collapseBtn.innerText = collapsed ? '›' : '‹';
        }
        render() {
            this.domList.replaceChildren();
            const empty = !this.pois.length;
            this.drawer.querySelectorAll('.export').forEach((button) => {
                button.disabled = empty;
            });
            this.drawer.querySelector('.export-images').disabled = !this.pois.some((poi) => poi.image);
            this.drawer.querySelector('.play').disabled = this.pois.length < 2;
            this.drawer.querySelector('input[type="range"]').disabled = this.pois.length < 2;
            if (empty) {
                const hint = document.createElement('p');
                hint.className = 'helper-empty';
                hint.textContent = 'Choose a view and press + to save it here. Add another view to preview the camera path.';
                this.domList.append(hint);
            }
            this.pois.forEach((poi, index) => {
                const div = document.createElement('div');
                div.classList.add('poi');
                const textHeading = document.createElement('h2');
                textHeading.innerText = `View ${index + 1}`;
                const wrapper = document.createElement('div');
                wrapper.classList.add('wrapper');
                const controls = document.createElement('div');
                controls.classList.add('poi-controls');
                const params = document.createElement('div');
                params.classList.add('poi-params');
                const image = new Image();
                image.alt = '';
                if (poi.image)
                    image.src = poi.image;
                const labelDuration = document.createElement('label');
                labelDuration.innerText = 'Duration';
                const inputDuration = document.createElement('input');
                inputDuration.classList.add(DOMClass.duration);
                inputDuration.dataset.index = `${index}`;
                inputDuration.type = 'number';
                inputDuration.step = '0.1';
                inputDuration.min = '0.1';
                inputDuration.setAttribute('aria-label', 'Duration in seconds');
                inputDuration.value = String(poi.duration);
                const fovRow = document.createElement('div');
                fovRow.classList.add('param-row');
                const labelFov = document.createElement('label');
                labelFov.textContent = 'FOV';
                const inputFov = document.createElement('input');
                inputFov.classList.add(DOMClass.fov);
                inputFov.dataset.index = `${index}`;
                inputFov.type = 'number';
                inputFov.min = '1';
                inputFov.max = '179';
                inputFov.step = '1';
                inputFov.value = String(Math.round(poi.fov));
                const sliderFov = document.createElement('input');
                sliderFov.classList.add(DOMClass.fovRange);
                sliderFov.dataset.index = `${index}`;
                sliderFov.type = 'range';
                sliderFov.min = '1';
                sliderFov.max = '179';
                sliderFov.step = '1';
                sliderFov.value = String(Math.round(poi.fov));
                fovRow.append(labelFov, inputFov, sliderFov);
                // Ease
                const labelEase = document.createElement('label');
                labelEase.innerText = 'Easing';
                const selectEase = document.createElement('select');
                selectEase.setAttribute('aria-label', 'Easing');
                selectEase.classList.add(DOMClass.ease);
                selectEase.dataset.index = `${index}`;
                const options = easeFunctions.map((x) => {
                    const op = document.createElement('option');
                    op.innerText = x;
                    op.value = x;
                    op.selected = x === poi.ease;
                    return op;
                });
                selectEase.append(...options);
                const btnRemove = document.createElement('button');
                btnRemove.classList.add(DOMClass.remove);
                btnRemove.title = 'Remove';
                btnRemove.dataset.index = `${index}`;
                btnRemove.innerText = 'x';
                const btnVisit = document.createElement('button');
                btnVisit.classList.add(DOMClass.visit);
                btnVisit.title = 'Visit';
                btnVisit.dataset.index = `${index}`;
                btnVisit.innerHTML = '&rarr;';
                const btnMoveUp = document.createElement('button');
                btnMoveUp.classList.add(DOMClass.moveUp);
                btnMoveUp.title = 'Move up';
                btnMoveUp.dataset.index = `${index}`;
                btnMoveUp.innerHTML = '&uarr;';
                const btnMoveDown = document.createElement('button');
                btnMoveDown.classList.add(DOMClass.moveDown);
                btnMoveDown.title = 'Move down';
                btnMoveDown.dataset.index = `${index}`;
                btnMoveDown.innerHTML = '&darr;';
                controls.append(btnRemove, btnVisit, btnMoveUp, btnMoveDown);
                params.append(labelDuration, inputDuration, labelEase, selectEase, fovRow);
                wrapper.append(image, controls);
                div.append(textHeading, wrapper, params);
                this.domList.appendChild(div);
            });
        }
    }

    /******************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */
    /* global Reflect, Promise, SuppressedError, Symbol, Iterator */


    function __awaiter(thisArg, _arguments, P, generator) {
        function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
        return new (P || (P = Promise))(function (resolve, reject) {
            function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
            function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
            function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
            step((generator = generator.apply(thisArg, _arguments || [])).next());
        });
    }

    typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
        var e = new Error(message);
        return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
    };

    function resolveEasing(name) {
        if (!name || name === 'linear')
            return undefined;
        return Easings[name];
    }
    function createScrollStory(config, camera, scene, canvasElement, scrollElement, cameraData) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
            const rig = new CameraRig(camera, scene);
            const data = cameraData !== null && cameraData !== void 0 ? cameraData : (((_a = config.camera) === null || _a === void 0 ? void 0 : _a.src) ? yield fetchCameraData(config.camera.src) : null);
            if (data === null || data === void 0 ? void 0 : data.animationClip) {
                rig.setAnimationClip(three.AnimationClip.parse(data.animationClip));
                rig.setAnimationTime(0);
            }
            if ((_b = config.scroll) === null || _b === void 0 ? void 0 : _b.height) {
                scrollElement.style.height = config.scroll.height;
            }
            const controls = new ScrollStoryControls(rig, {
                scrollElement,
                sections: config.sections,
                dampingFactor: (_d = (_c = config.scroll) === null || _c === void 0 ? void 0 : _c.dampingFactor) !== null && _d !== void 0 ? _d : 0.1,
                startOffset: (_f = (_e = config.scroll) === null || _e === void 0 ? void 0 : _e.startOffset) !== null && _f !== void 0 ? _f : '-50vh',
                endOffset: (_h = (_g = config.scroll) === null || _g === void 0 ? void 0 : _g.endOffset) !== null && _h !== void 0 ? _h : '-50vh',
                canvasFadeIn: (_k = (_j = config.transitions) === null || _j === void 0 ? void 0 : _j.canvasFadeIn) !== null && _k !== void 0 ? _k : { start: '0%', end: '15%' },
                canvasFadeOut: (_m = (_l = config.transitions) === null || _l === void 0 ? void 0 : _l.canvasFadeOut) !== null && _m !== void 0 ? _m : { start: '85%', end: '100%' },
                canvasElement,
                ease: resolveEasing((_o = config.scroll) === null || _o === void 0 ? void 0 : _o.ease),
            });
            return { controls, rig };
        });
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function fetchCameraData(src) {
        return __awaiter(this, void 0, void 0, function* () {
            const response = yield fetch(src);
            return response.json();
        });
    }

    const colors = {
        amber: ['琥珀', '#ffcd82'],
        mint: ['ミント', '#82e5cd'],
        sky: ['空色', '#99caff'],
        rose: ['珊瑚', '#ffaba4'],
        lilac: ['藤色', '#d8b9ff'],
    };
    const maxPoints = 20;
    const vector = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
    function validView(view, targets) {
        var _a;
        return (typeof view.target === 'string' &&
            Object.hasOwn(targets, view.target) &&
            ((_a = targets[view.target]) === null || _a === void 0 ? void 0 : _a.isObject3D) &&
            vector(view.position) &&
            (view.focus === undefined || vector(view.focus)) &&
            typeof view.title === 'string' &&
            !!view.title.trim() &&
            typeof view.caption === 'string');
    }
    /** Parse version 1 annotation JSON, checking coordinates and matching target keys. */
    function parseAnnotations(json, targets) {
        const { version, points } = JSON.parse(json);
        if (version !== 1 || !Array.isArray(points) || points.length > maxPoints)
            throw Error('Invalid annotation file');
        return points.map((point) => {
            const { title, caption, target, anchor, focus, position, side, color, visible } = point;
            if (!validView(point, targets) ||
                title.length > 24 ||
                caption.length > 240 ||
                !vector(anchor) ||
                !['left', 'right'].includes(side) ||
                typeof color !== 'string' ||
                !Object.hasOwn(colors, color) ||
                typeof visible !== 'boolean') {
                throw Error('Invalid annotation for target ' + target);
            }
            return Object.assign(Object.assign({ title, caption, target, anchor }, (focus ? { focus } : {})), { position, side, color, visible });
        });
    }
    /** Export the same versioned JSON format as the editor's download action. */
    function serializeAnnotations(points) {
        return JSON.stringify({ version: 1, points }, ['version', 'points', 'title', 'caption', 'target', 'position', 'anchor', 'focus', 'side', 'color', 'visible'], 2);
    }

    function createPanel(root, options, signal, render, updateLabel) {
        const { storageKey, targets, readOnly, points: initialPoints = [] } = options;
        const defaults = parseAnnotations(serializeAnnotations(initialPoints), targets);
        const parseSettings = (text) => parseAnnotations(text, targets);
        const $ = (selector) => root.querySelector(selector);
        const panel = $('aside');
        const file = $('#file');
        const title = $('#title');
        const caption = $('#caption');
        const selection = $('#selection');
        const visible = $('#visible');
        const sides = root.querySelectorAll('.sides button');
        const notice = $('.notice');
        let noticeTimer;
        signal.addEventListener('abort', () => clearTimeout(noticeTimer));
        function notify(message) {
            notice.textContent = message;
            notice.hidden = false;
            clearTimeout(noticeTimer);
            noticeTimer = setTimeout(() => {
                notice.hidden = true;
            }, 3500);
        }
        if (!storageKey)
            $('.storage-note').textContent = 'ブラウザの再読み込みで保存内容はリセットされます。';
        let saved = structuredClone(defaults);
        try {
            const json = storageKey && localStorage.getItem(storageKey);
            if (json)
                saved = parseSettings(json);
        }
        catch (_a) {
            notify('設定を読み込めなかったため、初期設定で表示しています。');
        }
        let pending = null;
        let points = structuredClone(saved);
        let index = 0;
        let mode = 'read';
        let picking = null;
        const dirty = () => serializeAnnotations(points) !== serializeAnnotations(saved);
        const current = () => points[index];
        function setPicking(action) {
            picking = action;
            $('.pick-note').hidden = !action;
            $('.viewer').classList.toggle('picking', !!action);
            if (action) {
                $('.pick-note span').textContent = action === 'add' ? 'ラベルを置く場所を選択' : '移動先を選択';
                $('.viewer').scrollIntoView({ block: 'nearest' });
            }
        }
        function sync() {
            const point = current();
            if (!point)
                return;
            selection.options[index].text = optionText(point, index);
            for (const button of root.querySelectorAll('#colors button')) {
                button.setAttribute('aria-pressed', String(button.value === point.color));
            }
            for (const button of sides)
                button.setAttribute('aria-pressed', String(button.value === point.side));
            updateLabel(index, point);
        }
        function optionText(point, i) {
            return String(i + 1).padStart(2, '0') + '　' + (point.title.trim() || '名称未設定');
        }
        function select(i) {
            setPicking(null);
            index = Math.max(0, Math.min(i, points.length - 1));
            const point = current();
            $('form').hidden = $('.selection').hidden = !point;
            $('#empty').hidden = !!point;
            $('#add').disabled = points.length >= maxPoints;
            $('#add').title = points.length >= maxPoints ? 'ラベルは20件まで追加できます' : 'ラベルを追加';
            $('#capture').disabled = $('#recall').disabled = !point;
            if (!point)
                return;
            selection.replaceChildren(...points.map((p, n) => new Option(optionText(p, n), String(n))));
            selection.selectedIndex = index;
            $('#up').disabled = index === 0;
            $('#down').disabled = index === points.length - 1;
            title.value = point.title;
            title.setCustomValidity('');
            caption.value = point.caption;
            visible.checked = point.visible;
            sync();
        }
        const modelTools = $('.model-tools');
        $('.model-tools span').textContent = options.modelName || 'GLB / glTF をドロップ';
        const input = $('#model-input');
        const zone = $('.drop-zone');
        const story = $('.story');
        let loading = false;
        function open(files) {
            return __awaiter(this, void 0, void 0, function* () {
                if (!files.length || !options.onOpenModel || loading || mode !== 'edit')
                    return;
                if (dirty() && !confirm('未保存の変更を破棄して、別のモデルを開きますか？'))
                    return;
                loading = true;
                zone.hidden = false;
                zone.textContent = 'モデルを読み込み中…';
                story.inert = true;
                try {
                    yield options.onOpenModel(files);
                }
                catch (error) {
                    if (!signal.aborted)
                        notify(error instanceof Error ? error.message : 'モデルを読み込めません。');
                }
                finally {
                    story.inert = false;
                    zone.hidden = true;
                    loading = false;
                }
            });
        }
        $('#open-model').onclick = () => input.click();
        input.onchange = () => {
            const files = Array.from(input.files);
            input.value = '';
            open(files);
        };
        if (options.onOpenModel) {
            story.ondragover = (event) => {
                if (!event.dataTransfer.types.includes('Files'))
                    return;
                event.preventDefault();
                if (loading || mode !== 'edit')
                    return;
                zone.textContent = 'GLB または glTF と関連ファイルをドロップ';
                zone.hidden = false;
            };
            story.ondragleave = (event) => {
                if (!loading && !story.contains(event.relatedTarget))
                    zone.hidden = true;
            };
            story.ondrop = (event) => {
                event.preventDefault();
                zone.hidden = true;
                open(Array.from(event.dataTransfer.files));
            };
        }
        const dialog = $('dialog');
        const code = $('dialog textarea');
        const status = $('.code-actions span');
        $('#code').onclick = () => __awaiter(this, void 0, void 0, function* () {
            if (!valid() || !options.generateCode)
                return;
            try {
                code.value = yield options.generateCode(structuredClone(points));
                if (signal.aborted)
                    return;
                status.textContent = '';
                dialog.showModal();
            }
            catch (_a) {
                notify('コードを生成できません。通信環境を確認してください。');
            }
        });
        $('#close-code').onclick = () => dialog.close();
        $('#copy-code').onclick = () => __awaiter(this, void 0, void 0, function* () {
            try {
                yield navigator.clipboard.writeText(code.value);
                status.textContent = 'コピーしました';
            }
            catch (_a) {
                code.select();
                status.textContent = '選択範囲をコピーしてください';
            }
        });
        $('#download-code').onclick = () => download(code.value, 'story.html', 'text/html');
        function show(nextMode, i = index) {
            var _a;
            setPicking(null);
            mode = nextMode;
            const editing = mode === 'edit';
            const preview = mode === 'preview';
            $('.story').classList.toggle('editing', editing);
            panel.hidden = !editing;
            modelTools.hidden = !editing || !options.onOpenModel;
            $('.camera-tools').hidden = !editing;
            $('#code').hidden = !editing || !options.generateCode;
            $('article').hidden = editing;
            $('#preview-status').hidden = !preview;
            $('#preview-status').textContent = dirty() ? 'プレビュー中・未保存' : 'プレビュー中';
            $('#edit').hidden = editing || !!readOnly;
            $('#edit span').textContent = preview ? '編集に戻る' : 'アノテーション設定';
            $('#preview').hidden = !editing;
            $('#save').hidden = mode === 'read';
            $('.toggle').hidden = editing;
            $('.source').hidden = mode !== 'read' || !options.sourceUrl;
            render(points, editing, preview ? i + 1 : 0);
            if (editing)
                select(i);
            root.host.scrollTop = 0;
            (_a = options.onModeChange) === null || _a === void 0 ? void 0 : _a.call(options, mode);
        }
        function valid() {
            const missing = points.findIndex((p) => !p.title.trim());
            if (missing < 0)
                return true;
            select(missing);
            title.setCustomValidity('ラベル名を入力してください。');
            title.reportValidity();
            return false;
        }
        function patch(props) {
            Object.assign(current(), props);
            sync();
        }
        for (const [key, [name, color]] of Object.entries(colors)) {
            const button = document.createElement('button');
            button.type = 'button';
            button.value = key;
            button.title = name;
            button.setAttribute('aria-label', name);
            button.style.setProperty('--swatch', color);
            button.onclick = () => patch({ color: key });
            $('#colors').append(button);
        }
        for (const button of sides)
            button.onclick = () => patch({ side: button.value === 'left' ? 'left' : 'right' });
        $('form').onsubmit = (event) => event.preventDefault();
        title.oninput = () => {
            title.setCustomValidity('');
            patch({ title: title.value });
        };
        caption.oninput = () => patch({ caption: caption.value });
        visible.onchange = () => patch({ visible: visible.checked });
        selection.onchange = () => select(selection.selectedIndex);
        $('#add').onclick = () => setPicking('add');
        $('#move').onclick = () => setPicking('move');
        $('#cancel-pick').onclick = () => setPicking(null);
        root.host.addEventListener('keydown', (event) => {
            if (event.key === 'Escape')
                setPicking(null);
        }, { signal });
        function reorder(offset) {
            const next = index + offset;
            points.splice(next, 0, ...points.splice(index, 1));
            show('edit', next);
        }
        $('#up').onclick = () => reorder(-1);
        $('#down').onclick = () => reorder(1);
        $('#delete').onclick = () => {
            if (!confirm('「' + current().title + '」を削除しますか？'))
                return;
            points.splice(index, 1);
            show('edit');
        };
        $('#reset').onclick = () => {
            if (!confirm('編集中のラベルをすべて初期設定に戻しますか？'))
                return;
            points = structuredClone(defaults);
            show('edit', 0);
        };
        $('#edit').disabled = false;
        $('#edit').onclick = () => show('edit');
        $('#preview').onclick = () => {
            if (valid())
                show('preview');
        };
        $('#cancel').onclick = () => {
            if (dirty() && !confirm('保存していない変更を破棄しますか？'))
                return;
            saved = pending !== null && pending !== void 0 ? pending : saved;
            pending = null;
            points = structuredClone(saved);
            show('read');
        };
        $('#save').onclick = () => {
            var _a;
            if (!valid())
                return;
            if (pending && !confirm('別のタブで設定が更新されています。この編集内容で上書きしますか？'))
                return;
            try {
                if (storageKey)
                    localStorage.setItem(storageKey, serializeAnnotations(points));
            }
            catch (_b) {
                notify('保存できません。編集画面からJSONを書き出してください。');
                return;
            }
            pending = null;
            saved = structuredClone(points);
            show('read');
            notify(storageKey ? 'このブラウザに保存しました' : '表示に反映しました');
            (_a = options.onSave) === null || _a === void 0 ? void 0 : _a.call(options, structuredClone(saved));
        };
        if (storageKey)
            window.addEventListener('storage', (event) => {
                if (event.key !== storageKey && event.key !== null)
                    return;
                let incoming;
                try {
                    incoming = event.newValue === null ? structuredClone(defaults) : parseSettings(event.newValue);
                }
                catch (_a) {
                    return;
                }
                if (mode !== 'read') {
                    pending = incoming;
                    notify('別のタブで設定が更新されました。編集中の内容はそのままです。');
                    return;
                }
                saved = incoming;
                points = structuredClone(saved);
                render(points, false, 0);
                notify('別のタブで保存した設定を反映しました');
            }, { signal });
        window.addEventListener('beforeunload', (event) => {
            if (dirty()) {
                event.preventDefault();
                event.returnValue = true;
            }
        }, { signal });
        $('#import').onclick = () => file.click();
        file.onchange = () => __awaiter(this, void 0, void 0, function* () {
            const input = file.files[0];
            file.value = '';
            if (!input)
                return;
            try {
                if (input.size > 100000)
                    throw Error();
                const imported = parseSettings(yield input.text());
                if (signal.aborted)
                    return;
                if (dirty() && !confirm('編集中の変更を読み込んだ設定で置き換えますか？'))
                    return;
                points = imported;
                show('edit', 0);
                notify('設定を読み込みました。確認後に保存してください。');
            }
            catch (_a) {
                notify('読み込めません。このモデルの設定JSONを選んでください。');
            }
        });
        $('#export').onclick = () => {
            if (!valid())
                return;
            download(serializeAnnotations(points), 'annotations.json', 'application/json');
        };
        function download(text, name, type) {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(new Blob([text], { type }));
            link.download = name;
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        }
        return {
            start() {
                show(options.startEditing && !readOnly ? 'edit' : 'read');
            },
            getPoints() {
                return structuredClone(saved);
            },
            follow(i) {
                if (i < 0)
                    return;
                if (mode === 'edit')
                    select(i);
                else
                    index = i;
            },
            current,
            capture(view) {
                if (!current())
                    return;
                patch(view);
                notify('「' + current().title + '」の視点を記録しました。保存して表示で確定します。');
            },
            get picking() {
                return picking;
            },
            place(location) {
                if (picking === 'add') {
                    points.push(Object.assign({ title: '新しいラベル', caption: '', color: 'amber', visible: true }, location));
                    show('edit', points.length - 1);
                    title.select();
                }
                else {
                    Object.assign(current(), location, { visible: true });
                    show('edit');
                }
            },
            miss() {
                $('.pick-note span').textContent = 'モデル上を選んでください';
            },
        };
    }

    function createOrbit(viewport, rig, enabled, changed, signal) {
        const camera = rig.camera;
        const up = rig.getAxisVectorFor(exports.CameraAction.Pan);
        const toY = new three.Quaternion().setFromUnitVectors(up, new three.Vector3(0, 1, 0));
        const fromY = toY.clone().invert();
        const focus = new three.Vector3();
        const position = new three.Vector3();
        const pointers = new Map();
        let dragged = false;
        let origin = new three.Vector2();
        function apply() {
            const quaternion = new three.Quaternion().setFromRotationMatrix(new three.Matrix4().lookAt(position, focus, up));
            rig.setWorldCoordinates({ position, quaternion });
            changed();
        }
        function zoom(factor) {
            const distance = position.distanceTo(focus);
            const radius = Math.max(camera.near * 2, Math.min(distance * factor, camera.far * 0.8));
            position.sub(focus).setLength(radius).add(focus);
            apply();
        }
        function pan(dx, dy) {
            const unit = (2 * position.distanceTo(focus) * Math.tan((camera.fov * Math.PI) / 360)) / viewport.clientHeight;
            const offset = new three.Vector3(-dx * unit, dy * unit, 0).applyQuaternion(rig.getWorldCoordinates().quaternion);
            position.add(offset);
            focus.add(offset);
        }
        viewport.addEventListener('wheel', (event) => {
            if (!enabled())
                return;
            event.preventDefault();
            const delta = event.deltaY * (event.deltaMode === 0 ? 1 : 16);
            zoom(Math.exp(Math.max(-0.4, Math.min(delta * 0.0015, 0.4))));
        }, { passive: false, signal });
        viewport.addEventListener('pointerdown', (event) => {
            if (!enabled() || event.button !== 0)
                return;
            const point = new three.Vector2(event.clientX, event.clientY);
            if (!pointers.size)
                origin = point.clone();
            pointers.set(event.pointerId, point);
            dragged = pointers.size > 1;
            viewport.setPointerCapture(event.pointerId);
        }, { signal });
        viewport.addEventListener('pointermove', (event) => {
            const last = pointers.get(event.pointerId);
            if (!last || !enabled())
                return;
            const next = new three.Vector2(event.clientX, event.clientY);
            if (!dragged && origin.distanceTo(next) < 4)
                return;
            dragged = true;
            const dx = next.x - last.x;
            const dy = next.y - last.y;
            const other = [...pointers.values()].find((point) => point !== last);
            if (other) {
                pan(dx / 2, dy / 2);
                zoom(Math.max(1, last.distanceTo(other)) / Math.max(1, next.distanceTo(other)));
            }
            else if (event.shiftKey) {
                pan(dx, dy);
                apply();
            }
            else {
                const angles = new three.Spherical().setFromVector3(position.clone().sub(focus).applyQuaternion(toY));
                angles.theta -= dx * 0.008;
                angles.phi -= dy * 0.008;
                position.setFromSpherical(angles.makeSafe()).applyQuaternion(fromY).add(focus);
                apply();
            }
            last.copy(next);
        }, { signal });
        for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
            viewport.addEventListener(type, (event) => pointers.delete(event.pointerId), { signal });
        }
        return {
            set(eye, aim) {
                position.copy(eye);
                focus.copy(aim);
                apply();
            },
            zoom,
            focus,
            get dragged() {
                return dragged;
            },
        };
    }

    var template = "<div class=\"story\" lang=\"ja\">\n  <header>\n    <a class=\"brand\">\n      <svg viewBox=\"0 0 32 32\"><path d=\"m16 2 12 7v14l-12 7-12-7V9L16 2Zm0 28V16L4 9m12 7 12-7M10 5.5l12 7V19\"/></svg>\n      <span lang=\"en\">Three Story Controls</span>\n    </a>\n    <a target=\"_blank\" rel=\"noopener\" class=\"source\" aria-label=\"ソースコード\">\n      <svg viewBox=\"0 0 24 24\"><path d=\"m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16\"/></svg>\n    </a>\n    <button id=\"edit\" disabled>\n      <svg viewBox=\"0 0 24 24\"><path d=\"M3 6h4m5 0h9M3 18h9m5 0h4\"/><circle cx=\"9.5\" cy=\"6\" r=\"2.5\"/><circle cx=\"14.5\" cy=\"18\" r=\"2.5\"/></svg>\n      <span>アノテーション設定</span>\n    </button>\n    <button id=\"code\" hidden aria-label=\"コード生成\" title=\"コード生成\">\n      <svg viewBox=\"0 0 24 24\"><path d=\"m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16\"/></svg>\n      <span>コード生成</span>\n    </button>\n    <button id=\"preview\" hidden>\n      <svg viewBox=\"0 0 24 24\"><path d=\"M2 12Q12 -3 22 12Q12 27 2 12Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>\n      プレビュー\n    </button>\n    <button id=\"save\" hidden>保存して表示</button>\n  </header>\n  <dialog aria-labelledby=\"code-title\">\n    <div class=\"editor-heading\">\n      <h2 id=\"code-title\">閲覧用のHTML</h2>\n      <button id=\"close-code\" aria-label=\"閉じる\"><svg viewBox=\"0 0 24 24\"><path d=\"m5 5 14 14M19 5 5 19\"/></svg></button>\n    </div>\n    <p>現在のラベルと視点を含みます。自分のモデルを使う場合は、HTMLと同じ場所にモデルを置き、関連ファイルのフォルダ構成を保ってWebサーバーで開いてください。</p>\n    <textarea readonly spellcheck=\"false\" aria-label=\"HTMLコード\"></textarea>\n    <div class=\"code-actions\">\n      <span role=\"status\"></span>\n      <button id=\"download-code\">HTMLを保存</button>\n      <button id=\"copy-code\">コピー</button>\n    </div>\n  </dialog>\n  <main>\n    <section class=\"viewer\" aria-label=\"3Dモデル\">\n      <div class=\"viewport\"></div>\n      <div class=\"model-tools\" hidden>\n        <button id=\"open-model\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6\"/></svg>モデルを開く</button>\n        <input id=\"model-input\" type=\"file\" multiple hidden accept=\".glb,.gltf,.bin,.jpg,.jpeg,.webp,.png,.avif,.ktx2\">\n        <span></span>\n      </div>\n      <div class=\"drop-zone\" hidden>GLB または glTF と関連ファイルをドロップ</div>\n      <div class=\"camera-tools\" hidden>\n        <p>ドラッグで回転 · Shift＋ドラッグで移動 · ホイールで拡大縮小</p>\n        <div>\n          <button id=\"home-view\" title=\"全体を表示\" aria-label=\"全体を表示\"><svg viewBox=\"0 0 24 24\"><path d=\"M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5\"/></svg></button>\n          <button id=\"zoom-out\" title=\"縮小\" aria-label=\"縮小\"><svg viewBox=\"0 0 24 24\"><path d=\"M5 12h14\"/></svg></button>\n          <button id=\"zoom-in\" title=\"拡大\" aria-label=\"拡大\"><svg viewBox=\"0 0 24 24\"><path d=\"M5 12h14M12 5v14\"/></svg></button>\n          <button id=\"recall\" title=\"選択したラベルの視点を表示\" aria-label=\"記録した視点を表示\"><svg viewBox=\"0 0 24 24\"><path d=\"M2 12Q12 -3 22 12Q12 27 2 12Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg></button>\n          <button id=\"capture\"><svg viewBox=\"0 0 24 24\"><path d=\"M3 7h4l2-3h6l2 3h4v13H3Z\"/><circle cx=\"12\" cy=\"13\" r=\"4\"/></svg>視点を記録</button>\n        </div>\n      </div>\n      <div class=\"annotations\"></div>\n      <div class=\"pick-note\" hidden>\n        <span role=\"status\">モデル上で位置を選んでください</span>\n        <button id=\"cancel-pick\">やめる</button>\n      </div>\n      <button class=\"toggle\" aria-pressed=\"true\">\n        <svg viewBox=\"0 0 24 24\"><path d=\"M2 12Q12 -3 22 12Q12 27 2 12Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>\n        ラベル\n      </button>\n    </section>\n    <article>\n      <p id=\"preview-status\" hidden>プレビュー中・未保存</p>\n      <h1></h1>\n      <p class=\"caption\" aria-live=\"polite\" aria-atomic=\"true\"></p>\n      <nav aria-label=\"見どころ\"></nav>\n      <div class=\"pagination\">\n        <button class=\"previous\" aria-label=\"前の視点\">\n          <svg viewBox=\"0 0 24 24\"><path d=\"M20 12H4m7-7-7 7 7 7\"/></svg>\n        </button>\n        <span class=\"counter\"></span>\n        <button class=\"next\" aria-label=\"次の視点\">\n          <svg viewBox=\"0 0 24 24\"><path d=\"M4 12h16m-7-7 7 7-7 7\"/></svg>\n        </button>\n      </div>\n    </article>\n    <aside hidden>\n      <div class=\"editor-heading\">\n        <h1>アノテーション</h1>\n        <button id=\"add\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 4v16M4 12h16\"/></svg>追加</button>\n      </div>\n      <div class=\"selection tools\">\n        <select id=\"selection\" aria-label=\"編集するラベル\"></select>\n        <button id=\"up\" aria-label=\"上へ移動\" title=\"上へ移動\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 20V4m-7 7 7-7 7 7\"/></svg></button>\n        <button id=\"down\" aria-label=\"下へ移動\" title=\"下へ移動\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 4v16m-7-7 7 7 7-7\"/></svg></button>\n        <button id=\"delete\" aria-label=\"削除\" title=\"削除\"><svg viewBox=\"0 0 24 24\"><path d=\"M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7\"/></svg></button>\n      </div>\n      <p id=\"empty\" hidden>「追加」を押して、モデル上に最初のラベルを置きましょう。</p>\n      <form>\n        <label>ラベル名<input id=\"title\" maxlength=\"24\" required autocomplete=\"off\"></label>\n        <label>説明文<textarea id=\"caption\" rows=\"4\" maxlength=\"240\"></textarea></label>\n        <div class=\"setting\">\n          <span id=\"color-label\">アクセント</span>\n          <div id=\"colors\" role=\"group\" aria-labelledby=\"color-label\"></div>\n        </div>\n        <div class=\"setting\">\n          <span id=\"direction\">ラベルの向き</span>\n          <div class=\"sides\" role=\"group\" aria-labelledby=\"direction\">\n            <button type=\"button\" value=\"left\">左</button>\n            <button type=\"button\" value=\"right\">右</button>\n          </div>\n        </div>\n        <label class=\"setting\">モデル上に表示<input id=\"visible\" type=\"checkbox\" role=\"switch\"></label>\n        <button type=\"button\" id=\"move\">\n          <svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"7\"/><path d=\"M12 2v5m0 10v5M2 12h5m10 0h5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/></svg>\n          モデル上で位置を変更\n        </button>\n      </form>\n      <div class=\"files\">\n        <input type=\"file\" accept=\".json,application/json\" id=\"file\" hidden>\n        <button id=\"import\">JSON 読込</button>\n        <button id=\"export\">書き出し</button>\n        <button id=\"reset\">初期設定に戻す</button>\n      </div>\n      <p class=\"storage-note\">保存先はこのブラウザです。</p>\n      <button id=\"cancel\">編集を終了</button>\n    </aside>\n    <p class=\"notice\" role=\"status\" hidden></p>\n  </main>\n</div>\n";

    var css = ":host {\n  display: block;\n  height: 100%;\n  min-height: 300px;\n  container-type: size;\n  overflow: auto;\n  position: relative;\n}\n.story { min-height: 100% }\n.brand:not([href]) { cursor: default }\n.story {\n  color-scheme: dark;\n  --gold: #ffcd82;\n  --ink: #101928;\n  --muted: #bacbdc;\n  --line: #a1bdd13d;\n  --gutter: clamp(24px, 5cqw, 90px);\n  font: 16px/1.6 system-ui, \"Hiragino Sans\", sans-serif;\n  color: #f5f7fc;\n  background: var(--ink);\n  scrollbar-color: #496780 var(--ink);\n}\n\n* { box-sizing: border-box }\n::selection { background: var(--gold); color: var(--ink) }\n.story, p, h1 { margin: 0 }\n.story {\n  background: radial-gradient(ellipse 52% 78% at 71% 48%, #274e67, #172a42 60%, var(--ink));\n  font-variant-numeric: tabular-nums;\n}\nbutton, a {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 10px;\n  color: inherit;\n  background: none;\n  font: inherit;\n  font-size: 14px;\n  text-decoration: none;\n  cursor: pointer;\n  min-height: 44px;\n  border: 0;\n  padding: 0;\n  transition: color 150ms, background-color 150ms, border-color 150ms;\n}\n:is(button, a):focus-visible { outline: 3px solid #9ae4f4; outline-offset: 3px }\n:is(button, a):hover { color: var(--gold) }\nsvg {\n  width: 20px;\n  height: 20px;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1.65;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\nheader {\n  display: flex;\n  align-items: center;\n  height: 72px;\n  padding: 0 var(--gutter);\n  border-bottom: 1px solid var(--line);\n}\n.brand { gap: 12px; font-weight: 650; font-size: 17px; letter-spacing: -0.02em; margin-right: auto }\n.brand svg { width: 30px; height: 30px; color: var(--gold) }\nheader { gap: 12px; background: #101928b3 }\nheader button, .source, #move, .tools button, #add {\n  padding: 0 16px;\n  min-height: 40px;\n  border: 1px solid var(--line);\n  border-radius: 8px;\n}\n.source { width: 40px; padding: 0 }\nheader button:hover, .source:hover, #move:hover, .tools button:hover { background: #ffffff0c; border-color: #869ab5 }\n#save, #add { background: var(--gold); color: var(--ink); font-weight: 650; border: 0 }\n#save:hover, #add:hover { background: #ffe0ad }\n#preview-status { color: var(--gold); font-size: 14px; margin-bottom: 10px }\nmain {\n  min-height: calc(100cqh - 72px);\n  max-width: 1750px;\n  margin: auto;\n  display: grid;\n  grid-template-columns: clamp(280px, 28cqw, 430px) 1fr;\n  padding-left: var(--gutter);\n}\narticle {\n  grid-area: 1 / 1;\n  align-self: center;\n  padding: 40px 0;\n}\nh1 {\n  font: 600 clamp(38px, 4.15cqw, 68px)/1.35 \"Hiragino Mincho ProN\", \"Yu Mincho\", serif;\n  letter-spacing: 0.045em;\n  overflow-wrap: anywhere;\n}\nh1.long-title { font-size: clamp(24px, 2.4cqw, 38px) }\n.caption {\n  font-size: clamp(15px, 1.22cqw, 18px);\n  line-height: 1.95;\n  min-height: 5.85em;\n  margin: 20px 0 36px;\n  color: #d5e1f0;\n  text-wrap: pretty;\n  overflow-wrap: anywhere;\n  white-space: pre-line;\n}\nnav { border-top: 1px solid var(--line); max-height: 38svh; overflow-y: auto; padding-inline: 4px }\nnav button {\n  width: 100%;\n  justify-content: flex-start;\n  gap: 22px;\n  text-align: left;\n  overflow-wrap: anywhere;\n  font-size: 16px;\n  padding: 0 8px;\n  min-height: clamp(56px, 7.7vh, 80px);\n  border-bottom: 1px solid var(--line);\n  color: var(--muted);\n}\nnav span { font-size: 13px; letter-spacing: 0.04em }\nnav button:not([aria-current]):hover { color: #fff }\nnav button[aria-current] { color: var(--accent); font-weight: 650 }\nnav button::after {\n  content: \"\";\n  flex: none;\n  width: 7px;\n  height: 7px;\n  border-top: 1.5px solid;\n  border-right: 1.5px solid;\n  transform: rotate(45deg);\n  margin-left: auto;\n}\nnav button[aria-current]::after {\n  background: currentColor;\n  border-radius: 50%;\n  transform: none;\n}\n.pagination {\n  display: flex;\n  align-items: center;\n  gap: 20px;\n  margin-top: 36px;\n}\n.counter { font-size: 14px; color: var(--muted); word-spacing: 5px }\n.pagination button {\n  width: 46px;\n  height: 46px;\n  border: 1px solid #7790a9;\n  border-radius: 50%;\n}\n.pagination button:hover { border-color: currentColor }\n.viewer {\n  grid-column: 2;\n  position: relative;\n  overflow: hidden;\n  min-height: 480px;\n}\n.viewport, .annotations { position: absolute; inset: 0 }\n.annotations { pointer-events: none; container-type: inline-size }\n.viewport { mask-image: linear-gradient(to right, transparent, black 9%); touch-action: pan-y pinch-zoom }\n.viewport canvas { display: block; width: 100%; height: 100% }\n.toggle {\n  position: absolute;\n  top: 24px;\n  right: var(--gutter);\n  border-radius: 24px;\n  padding: 0 16px;\n  border: 1px solid var(--line);\n  background: #101928cf;\n}\n.toggle[aria-pressed=false] svg { opacity: 0.55 }\n.toggle[aria-pressed=false] { text-decoration: line-through }\n\n.pin {\n  position: absolute;\n  translate: -50% -50%;\n  width: 24px;\n  min-height: 24px;\n  pointer-events: auto;\n  color: var(--accent);\n  white-space: nowrap;\n}\n.pin::before, .pin::after { content: \"\"; position: absolute }\n.pin::before {\n  left: 50%;\n  width: var(--line-length);\n  height: 1px;\n  background: var(--accent);\n  transform-origin: left center;\n  transform: rotate(var(--angle));\n}\n.pin::after {\n  width: 8px;\n  height: 8px;\n  border: 4px solid #102339db;\n  border-radius: 50%;\n  background: var(--accent);\n  box-shadow: 0 0 0 1px var(--accent);\n}\n.pin span {\n  position: absolute;\n  left: calc(50% + var(--arm));\n  translate: 0 var(--shift);\n  max-width: min(18em, 40cqw);\n  text-overflow: ellipsis;\n  overflow: hidden;\n  background: #101d31f5;\n  color: #f1f6ff;\n  padding: 7px 15px;\n  border: 1px solid color-mix(in srgb, var(--accent) 65%, #142339);\n  border-radius: 9px;\n  font-weight: 550;\n  box-shadow: 0 5px 16px #06102130;\n}\n.pin.left span { left: auto; right: calc(50% + var(--arm)) }\n.pin:is([aria-current], :hover, :focus-visible) { z-index: 1 }\n.pin:is([aria-current], :hover, :focus-visible) span { background: var(--accent); color: var(--ink) }\n.pin[aria-current]::after { outline: 4px solid color-mix(in srgb, var(--accent) 30%, transparent) }\n.pin.unlisted span { border-style: dashed; opacity: 0.6 }\n.picking :is(.annotations, .pin) { pointer-events: none; visibility: hidden }\n.picking .viewport { cursor: crosshair }\n.pick-note, .notice {\n  position: absolute;\n  left: 50%;\n  top: 16px;\n  transform: translateX(-50%);\n  width: max-content;\n  max-width: 95%;\n  border-radius: 10px;\n  display: flex;\n  align-items: center;\n  gap: 18px;\n  padding: 0 16px;\n  background: #0c1627;\n  color: #f2f7ff;\n  font-size: 14px;\n  box-shadow: 0 6px 16px #03132933;\n  z-index: 2;\n}\n.pick-note button { color: var(--gold) }\n.notice { position: absolute; width: fit-content; padding: 12px 18px; top: auto; bottom: 26px; background: #e6f6ff; color: var(--ink) }\n.editing main { grid-template-columns: clamp(355px, 32cqw, 460px) 1fr; padding-left: 0 }\n.editing .viewer { height: calc(100cqh - 72px); min-height: 0 }\n.editing .viewport { mask-image: none }\naside {\n  grid-area: 1 / 1;\n  height: calc(100cqh - 72px);\n  padding: 26px clamp(20px, 2cqw, 36px);\n  background: #142135;\n  border-right: 1px solid var(--line);\n  overflow: auto;\n  font-size: 14px;\n}\n.editor-heading, .tools, .setting, .files, #colors, .sides {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n.editor-heading { margin-bottom: 18px }\n.editor-heading h1 { font: 650 21px/1.4 system-ui; letter-spacing: 0 }\n#add { gap: 5px; padding: 0 13px }\n.tools { gap: 5px }\n.tools button { padding: 0; width: 38px; flex-shrink: 0 }\n#delete:hover { color: #ffaba4 }\n:disabled { opacity: 0.4; cursor: default }\ninput, select, textarea {\n  font: inherit;\n  font-size: 15px;\n  background: #0c182a;\n  border: 1px solid #445875;\n  border-radius: 7px;\n  width: 100%;\n  min-width: 0;\n  padding: 9px 12px;\n  color: #f6f9ff;\n  accent-color: var(--gold);\n}\nselect { height: 42px; text-overflow: ellipsis }\nform { margin: 22px 0 0; border-block: 1px solid var(--line); padding: 18px 0; color: #d5e1f0 }\nform > label { display: block; margin-bottom: 14px }\ninput, textarea { margin-top: 6px; display: block }\ntextarea { line-height: 1.6; resize: vertical; min-height: 5em }\n:is(select, input, textarea):focus-visible { outline: 2px solid var(--gold); outline-offset: 1px }\n.setting { min-height: 44px; margin: 6px 0 }\n#colors button { width: 34px; min-height: 40px }\n#colors button::before {\n  content: \"\"; width: 22px; height: 22px; border-radius: 50%; background: var(--swatch);\n}\n#colors button[aria-pressed=true]::before { outline: 2px solid var(--swatch); outline-offset: 3px }\n.sides { border-radius: 7px; background: #0c182a; padding: 3px }\n.sides button { width: 62px; min-height: 32px; border-radius: 5px }\n.sides [aria-pressed=true] { background: #364b63; color: #fff }\n#visible {\n  appearance: none;\n  background: #536880;\n  width: 42px;\n  height: 24px;\n  border: 0;\n  border-radius: 18px;\n  padding: 3px;\n  margin: 0;\n  cursor: pointer;\n}\n#visible::before { content: \"\"; display: block; width: 18px; height: 18px; background: white; border-radius: 50% }\n#visible:checked { background: var(--gold) }\n#visible:checked::before { transform: translateX(18px); background: var(--ink) }\n#move { width: 100%; margin-top: 12px; color: #f6f9ff; min-height: 44px }\n.files { margin: 10px 0; gap: 14px; justify-content: flex-start; flex-wrap: wrap }\n.files button { font-size: 13px }\n#reset { margin-left: auto }\n.storage-note, #cancel { color: var(--muted); font-size: 13px }\n#cancel { text-decoration: underline; text-underline-offset: 4px }\n#empty { margin: 24px 0; color: var(--muted) }\n@container (max-width: 840px) {\n  .story { background: radial-gradient(ellipse 85% 46% at 50% 25%, #274e67, var(--ink)) }\n  header { height: 56px }\n  .editing header { position: sticky; top: 0; z-index: 3; background: var(--ink) }\n  .editing .viewer { scroll-margin-top: 56px }\n  header { padding-inline: 16px; gap: 6px }\n  header button { padding: 0 10px; font-size: 13px; gap: 6px }\n  .brand { font-size: 14px; gap: 8px }\n  .source { display: none }\n  aside { height: auto; border: none; border-top: 1px solid var(--line); padding: 18px var(--gutter) }\n  input, select, textarea { font-size: 16px }\n  .pick-note { top: 5px; font-size: 13px }\n  .pick-note button { min-height: 38px }\n  main { display: flex; flex-direction: column; padding: 0 }\n  .viewer { min-height: 0; height: clamp(300px, 48svh, 540px) }\n  .viewport { mask-image: linear-gradient(to top, transparent, black 7%) }\n  .toggle { top: 4px; right: 12px; font-size: 12px; border: 0; background: transparent; padding: 0 6px }\n  .pin { font-size: 12px }\n  .pin span { padding: 4px 8px }\n  article { width: 100%; padding: 0 var(--gutter) 24px; position: relative }\n  article h1 { font-size: clamp(22px, 6.6cqw, 32px); line-height: 44px; margin-right: 143px }\n  article .long-title { font-size: 21px; line-height: 1.5; padding-top: 6px }\n  .pagination { position: absolute; right: var(--gutter); top: 0; gap: 10px; margin: 0 }\n  .pagination button { width: 44px; height: 44px }\n  .counter { font-size: 12px; word-spacing: 0 }\n  .caption { margin: 12px 0 16px; line-height: 1.8; min-height: 5.4em }\n  nav { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; border: none }\n  nav button { min-height: 50px; padding: 0; font-size: 14px; gap: 10px }\n  nav span { font-size: 12px }\n}\n@container (max-width: 360px) {\n  .story { --gutter: 16px }\n  .counter { display: none }\n  article h1 { margin-right: 104px }\n  .files { gap: 10px }\n}\n\n@container (max-width: 490px) {\n  .brand span { display: none }\n  .brand { min-width: 36px }\n  #colors button { width: 31px }\n}\n\n.editing .viewport, .editing .annotations { inset: 26px 0 72px }\n.editing .viewport { touch-action: none; cursor: grab }\n.editing .viewport:active { cursor: grabbing }\n.editing .picking .viewport { cursor: crosshair }\n.model-tools, .camera-tools, .drop-zone { position: absolute; z-index: 2 }\n.model-tools {\n  top: 18px; left: 22px; right: 22px; display: flex; align-items: center; gap: 14px;\n  pointer-events: none; font-size: 13px; color: #d0e1f1;\n}\n.model-tools span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-shadow: 0 1px 3px #091425 }\n#open-model, .camera-tools > div {\n  border: 1px solid #526980; border-radius: 10px; background: #101d31f7;\n  box-shadow: 0 6px 18px #060f2038; flex-shrink: 0; pointer-events: auto;\n}\n#open-model { padding-inline: 14px; min-height: 40px }\n.drop-zone {\n  inset: 12px; border: 2px dashed var(--gold); background: #101928ed; pointer-events: none;\n  color: var(--gold); display: grid; place-items: center; border-radius: 12px; padding: 20px;\n}\n.camera-tools {\n  bottom: 20px; left: 50%; transform: translateX(-50%);\n  width: max-content; max-width: 100%; display: grid; justify-items: center; gap: 10px;\n}\n.camera-tools p { font-size: 12px; color: #d8e6f5; text-shadow: 0 1px 4px #081522 }\n.camera-tools > div { display: flex; padding: 4px; align-items: center }\n.camera-tools button { min-width: 42px; min-height: 38px; border-radius: 7px }\n.camera-tools button:enabled:hover, #open-model:hover { background: #263952 }\n#capture, #copy-code { background: var(--gold); color: var(--ink); font-weight: 650; gap: 6px; padding: 0 14px; margin-left: 6px }\n#capture:enabled:hover, #copy-code:hover { background: #ffdfa8 }\n.picking .model-tools, .picking .camera-tools { display: none }\n.pick-note { z-index: 3 }\n.notice { z-index: 4; bottom: auto; top: 85px; max-width: min(90%, 500px); overflow-wrap: anywhere; pointer-events: none }\ndialog {\n  color: #f6f9ff; background: #142135; border: 1px solid #516882;\n  width: min(680px, 94vw); padding: clamp(16px, 3vw, 32px); border-radius: 14px;\n}\ndialog::backdrop { background: #040b18b8 }\ndialog h2 { font-size: 20px; margin: 0 }\ndialog p { font-size: 14px; color: #c5d6e8 }\ndialog textarea { font: 13px/1.6 ui-monospace, monospace; height: 38dvh; margin-block: 20px; white-space: pre; tab-size: 2 }\n.code-actions { display: flex; gap: 12px; align-items: center; justify-content: end; flex-wrap: wrap }\n.code-actions span { margin-right: auto; color: #82e5cd; font-size: 13px }\n#close-code { width: 44px }\n#copy-code { border-radius: 8px }\n@container (max-width: 840px) {\n  .editing .viewer { height: clamp(320px, 46svh, 465px) }\n  .editing .viewport, .editing .annotations { inset: 42px 0 54px }\n  .model-tools { top: 8px; left: 10px; right: 10px; gap: 10px; font-size: 12px }\n  #open-model { font-size: 12px; min-height: 36px; padding-inline: 10px; gap: 5px }\n  .camera-tools { bottom: 8px }\n  .camera-tools p { display: none }\n  .camera-tools button { min-width: 38px }\n  #capture { padding: 0 9px; font-size: 13px }\n  #code span { display: none }\n  #code { padding-inline: 9px }\n  .notice { top: 64px; font-size: 13px }\n}\n@container (max-width: 360px) {\n  .editing .brand { display: none }\n  .editing header { justify-content: flex-end; padding-inline: 8px }\n}\n\n[hidden] { display: none }\n";

    function layoutPins(annotations, points) {
        var _a;
        if (annotations.hidden)
            return;
        const width = annotations.clientWidth;
        const height = annotations.clientHeight;
        const occupied = [];
        const pins = points.map((p) => p.annotation).filter((pin) => pin && !pin.hidden);
        pins.sort((a, b) => Number(b.hasAttribute('aria-current')) - Number(a.hasAttribute('aria-current')));
        const widths = pins.map((pin) => pin.firstElementChild.offsetWidth);
        for (const [i, pin] of pins.entries()) {
            const x = (parseFloat(pin.style.left) * width) / 100;
            const y = (parseFloat(pin.style.top) * height) / 100;
            const w = widths[i];
            const arm = Math.min(width * 0.09, 90);
            const preferredLeft = pin.dataset.side === 'left';
            const fits = (preferredLeft ? x : width - x) >= w + 24;
            const left = fits ? preferredLeft : x > width / 2;
            const length = Math.max(8, Math.min(arm, (left ? x : width - x) - w - 8));
            const start = left ? x - length - w : x + length;
            const shifts = [0, -46, 46, -92, 92];
            const shift = (_a = shifts.find((dy) => y + dy > 20 &&
                y + dy < height - 20 &&
                occupied.every((box) => Math.abs(box.y - y - dy) >= 43 || start > box.right || start + w < box.left))) !== null && _a !== void 0 ? _a : 0;
            occupied.push({ left: start, right: start + w, y: y + shift });
            pin.classList.toggle('left', left);
            pin.style.setProperty('--arm', length + 'px');
            pin.style.setProperty('--shift', shift + 'px');
            pin.style.setProperty('--line-length', Math.hypot(length, shift) + 'px');
            pin.style.setProperty('--angle', Math.atan2(shift, left ? -length : length) + 'rad');
        }
    }
    /** Mounts a viewer and visual annotation editor in an isolated shadow root. */
    class AnnotationEditor {
        constructor(options) {
            this.instance = mount(options);
        }
        /** Return a copy of the saved annotations, excluding pending edits. */
        getPoints() {
            var _a, _b;
            return (_b = (_a = this.instance) === null || _a === void 0 ? void 0 : _a.getPoints()) !== null && _b !== void 0 ? _b : [];
        }
        /** Refresh labels and the canvas after external transforms or animation. */
        update() {
            var _a;
            (_a = this.instance) === null || _a === void 0 ? void 0 : _a.draw();
        }
        /** Release listeners and the panel without disposing caller-owned Three.js resources. */
        dispose() {
            var _a;
            (_a = this.instance) === null || _a === void 0 ? void 0 : _a.dispose();
            this.instance = null;
        }
    }
    function mount(options) {
        const { container, rig, renderer, targets, overview, focusDistance } = options;
        if (!validView(overview, targets) || Object.values(targets).some((target) => !(target === null || target === void 0 ? void 0 : target.isObject3D)))
            throw Error('Invalid overview or target');
        if (focusDistance !== undefined && (!Number.isFinite(focusDistance) || focusDistance <= 0))
            throw Error('Invalid focus distance');
        if (!rig.camera.isPerspectiveCamera)
            throw Error('AnnotationEditor requires a perspective camera');
        const camera = rig.camera;
        const initialFov = camera.fov;
        const initialAspect = camera.aspect;
        const initialPose = rig.getWorldCoordinates();
        const size = renderer.getSize(new three.Vector2());
        const { parentNode, nextSibling } = renderer.domElement;
        const events = new AbortController();
        const { signal } = events;
        const host = document.createElement('div');
        host.style.height = '100%';
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML = '<style>' + css + '</style>' + template;
        const $ = (selector) => root.querySelector(selector);
        if (options.homeUrl)
            $('.brand').href = options.homeUrl;
        if (options.sourceUrl)
            $('.source').href = options.sourceUrl;
        const viewport = $('.viewport');
        const annotations = $('.annotations');
        const nav = $('nav');
        const toggle = $('.toggle');
        const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
        const counter = $('.counter');
        const number = (n) => String(n).padStart(2, '0');
        const vector = (values) => new three.Vector3().fromArray(values);
        const editor = createPanel(root, options, signal, renderStory, updateLabel);
        const objects = Object.values(targets);
        const roots = objects.filter((object) => {
            for (let ancestor = object.parent; ancestor; ancestor = ancestor.parent)
                if (objects.includes(ancestor))
                    return false;
            return true;
        });
        container.append(host);
        viewport.append(renderer.domElement);
        let controls;
        let points = [];
        let editing = false;
        let active = 0;
        const orbit = createOrbit(viewport, rig, () => editing, () => {
            const { position, quaternion } = rig.getWorldCoordinates();
            for (const point of points)
                Object.assign(point, { position, quaternion });
            draw();
        }, signal);
        function frame(view) {
            var _a;
            const aim = targets[view.target].localToWorld(vector((_a = view.focus) !== null && _a !== void 0 ? _a : [0, 0, 0]));
            orbit.set(vector(view.position), aim);
        }
        $('#home-view').onclick = () => frame(overview);
        $('#recall').onclick = () => frame(editor.current());
        $('#zoom-in').onclick = () => orbit.zoom(0.8);
        $('#zoom-out').onclick = () => orbit.zoom(1.25);
        $('#capture').onclick = () => {
            const point = editor.current();
            editor.capture({
                position: rig.getWorldCoordinates().position.toArray(),
                focus: targets[point.target].worldToLocal(orbit.focus.clone()).toArray(),
            });
        };
        function stylePin(pin, data) {
            const text = data.title.trim() || '名称未設定';
            pin.firstChild.textContent = text;
            pin.title = text;
            pin.style.setProperty('--accent', colors[data.color][1]);
            pin.dataset.side = data.side;
            pin.classList.toggle('unlisted', !data.visible);
        }
        function updateLabel(i, data) {
            const pin = points[i + 1].annotation;
            stylePin(pin, data);
            if (active !== i + 1)
                controls.goToPOI(i + 1);
            layoutPins(annotations, points);
        }
        function marker(data, index) {
            const element = document.createElement('button');
            const label = document.createElement('span');
            label.textContent = number(index + 1);
            element.append(label, data.title);
            element.style.setProperty('--accent', colors['color' in data ? data.color : 'amber'][1]);
            nav.append(element);
            const point = {
                target: targets[data.target],
                caption: data.caption,
                position: vector(data.position),
                element,
                duration: 0,
            };
            if (data.focus)
                point.focus = vector(data.focus);
            if ('anchor' in data && 'visible' in data) {
                point.anchor = vector(data.anchor);
                if (editing || data.visible) {
                    const pin = document.createElement('button');
                    pin.className = 'pin';
                    pin.append(document.createElement('span'));
                    stylePin(pin, data);
                    annotations.append(pin);
                    point.annotation = pin;
                }
            }
            return point;
        }
        function renderStory(data, edit, initial) {
            const pose = editing && edit ? rig.getWorldCoordinates() : null;
            controls === null || controls === void 0 ? void 0 : controls.disable();
            if (rig.isMoving()) {
                const { position, quaternion } = rig.getWorldCoordinates();
                rig.flyTo(position, quaternion, 0, undefined, true, true);
            }
            editing = edit;
            annotations.replaceChildren();
            annotations.hidden = false;
            toggle.setAttribute('aria-pressed', 'true');
            nav.replaceChildren();
            points = [overview, ...data].map(marker);
            controls = new StoryPointsControls(rig, points, {
                captionElement: $('.caption'),
                useKeyboard: false,
                cycle: true,
            });
            controls.addEventListener('change', ({ index }) => {
                var _a;
                active = index;
                counter.textContent = number(index + 1) + ' / ' + number(points.length);
                editor.follow(index - 1);
                if (!editing) {
                    const title = $('article h1');
                    title.textContent = index === 0 ? ((_a = options.title) !== null && _a !== void 0 ? _a : overview.title) : data[index - 1].title;
                    title.classList.toggle('long-title', title.textContent.length > 7);
                    const button = points[index].element;
                    const offset = button.offsetTop - nav.offsetTop;
                    if (offset < nav.scrollTop)
                        nav.scrollTop = offset;
                    else if (offset + button.offsetHeight > nav.scrollTop + nav.clientHeight) {
                        nav.scrollTop = offset + button.offsetHeight - nav.clientHeight;
                    }
                }
            });
            controls.enable();
            controls.goToPOI(points[initial] ? initial : 0);
            if (editing && pose)
                orbit.set(pose.position, orbit.focus);
            else if (editing)
                frame(overview);
            setMotion();
            resize();
            $('.pagination').hidden = toggle.hidden = !data.length || editing;
        }
        $('.next').onclick = () => controls.nextPOI();
        $('.previous').onclick = () => controls.prevPOI();
        toggle.onclick = () => {
            annotations.hidden = !annotations.hidden;
            toggle.setAttribute('aria-pressed', String(!annotations.hidden));
            if (!annotations.hidden)
                layoutPins(annotations, points);
        };
        const swipe = new SwipeAdaptor({ domElement: viewport });
        let swiped = false;
        viewport.addEventListener('pointerdown', () => {
            swiped = false;
        });
        swipe.addEventListener('trigger', (event) => {
            if (!('x' in event) || typeof event.x !== 'number')
                return;
            const { x } = event;
            if (editing)
                return;
            swiped = true;
            if (x < 0)
                controls.nextPOI();
            if (x > 0)
                controls.prevPOI();
        });
        swipe.connect();
        const raycaster = new three.Raycaster();
        const pointer = new three.Vector2();
        viewport.addEventListener('click', (event) => {
            if (swiped || (editing && orbit.dragged))
                return;
            const bounds = viewport.getBoundingClientRect();
            pointer.set((2 * (event.clientX - bounds.left)) / bounds.width - 1, 1 - (2 * (event.clientY - bounds.top)) / bounds.height);
            raycaster.setFromCamera(pointer, camera);
            const hit = raycaster.intersectObjects(roots, true).find(({ object }) => 'isMesh' in object && object.isMesh);
            if (editor.picking) {
                if (!hit)
                    return editor.miss();
                let object = hit.object;
                while (!objects.includes(object))
                    object = object.parent;
                const target = Object.keys(targets).find((key) => targets[key] === object);
                const anchor = object.worldToLocal(hit.point.clone()).toArray();
                const offset = rig.getWorldCoordinates().position.sub(hit.point);
                offset.setLength(focusDistance !== null && focusDistance !== void 0 ? focusDistance : offset.length() * 0.3);
                editor.place({
                    target,
                    anchor,
                    focus: anchor,
                    position: hit.point.clone().add(offset).toArray(),
                    side: pointer.x < 0 ? 'left' : 'right',
                });
            }
            else if (hit) {
                controls.goToObject(hit.object, hit.point);
            }
        });
        function draw() {
            if (signal.aborted)
                return;
            controls.update();
            layoutPins(annotations, points);
            renderer.render(rig.scene, camera);
        }
        function resize() {
            if (signal.aborted || !viewport.clientWidth || !viewport.clientHeight)
                return;
            camera.aspect = viewport.clientWidth / viewport.clientHeight;
            camera.fov = Math.max(initialFov, (2 * Math.atan(Math.tan((initialFov * Math.PI) / 360) / camera.aspect) * 180) / Math.PI);
            camera.updateProjectionMatrix();
            renderer.setSize(viewport.clientWidth, viewport.clientHeight, false);
            draw();
        }
        function setMotion() {
            for (const point of points)
                point.duration = editing || reducedMotion.matches ? 0 : 0.7;
        }
        host.tabIndex = 0;
        host.addEventListener('keydown', (event) => {
            if (editing || event.altKey || event.ctrlKey || event.metaKey)
                return;
            if (['ArrowLeft', 'ArrowUp'].includes(event.key))
                controls.prevPOI();
            else if (['ArrowRight', 'ArrowDown'].includes(event.key))
                controls.nextPOI();
            else
                return;
            event.preventDefault();
        }, { signal });
        editor.start();
        reducedMotion.addEventListener('change', setMotion, { signal });
        const observer = new ResizeObserver(resize);
        observer.observe(viewport);
        rig.addEventListener('CameraMoveUpdate', draw);
        return {
            draw,
            getPoints: editor.getPoints,
            dispose() {
                events.abort();
                observer.disconnect();
                rig.removeEventListener('CameraMoveUpdate', draw);
                controls.disable();
                swipe.disconnect();
                rig.flyTo(initialPose.position, initialPose.quaternion, 0, undefined, true, true);
                camera.fov = initialFov;
                camera.aspect = initialAspect;
                camera.updateProjectionMatrix();
                renderer.setSize(size.x, size.y, false);
                renderer.domElement.remove();
                if (parentNode)
                    parentNode.insertBefore(renderer.domElement, (nextSibling === null || nextSibling === void 0 ? void 0 : nextSibling.parentNode) === parentNode ? nextSibling : null);
                host.remove();
            },
        };
    }

    exports.AnnotationEditor = AnnotationEditor;
    exports.BaseAdaptor = BaseAdaptor;
    exports.CameraHelper = CameraHelper;
    exports.CameraRig = CameraRig;
    exports.Damper = Damper;
    exports.Easings = Easings;
    exports.FreeMovementControls = FreeMovementControls;
    exports.KeyboardAdaptor = KeyboardAdaptor;
    exports.PathPointsControls = PathPointsControls;
    exports.PointerAdaptor = PointerAdaptor;
    exports.ScrollAdaptor = ScrollAdaptor;
    exports.ScrollControls = ScrollControls;
    exports.ScrollStoryControls = ScrollStoryControls;
    exports.StoryPointsControls = StoryPointsControls;
    exports.SwipeAdaptor = SwipeAdaptor;
    exports.ThreeDOFControls = ThreeDOFControls;
    exports.WheelAdaptor = WheelAdaptor;
    exports.createScrollStory = createScrollStory;
    exports.parseAnnotations = parseAnnotations;
    exports.serializeAnnotations = serializeAnnotations;

}));
//# sourceMappingURL=three-story-controls.js.map
