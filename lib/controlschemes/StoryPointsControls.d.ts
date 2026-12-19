import { EventDispatcher, Object3D, Vector3, Quaternion } from 'three';
import { BaseControls, POIsControlsEventMap } from './BaseControls';
import { CameraRig } from '../CameraRig';
export interface StoryPointMarker {
    /** Camera position */
    position: Vector3;
    /** Camera quaternion */
    quaternion: Quaternion;
    /** Transition duration, defaults to 1 */
    duration?: number;
    /** Transition easing, defaults to power1 */
    ease?: string;
    /** Use spherical interpolation for rotation, defaults to true */
    useSlerp?: boolean;
    /** Plain text displayed in the controls' captionElement. */
    caption?: string;
    /** A button that selects this point and receives aria-current="step" when selected. */
    element?: HTMLElement;
}
/** The camera looks at the object's world origin on selection unless a quaternion is supplied. */
export interface ModelStoryPoint extends Omit<StoryPointMarker, 'quaternion'> {
    /** Mesh or group to frame and select from raycast hits. */
    target: Object3D;
    /** Button in an overlay covering the camera viewport. Call update() before rendering. */
    annotation?: HTMLElement;
    /** Position of the annotation in target-local coordinates. Defaults to the origin. */
    anchor?: Vector3;
    /** Camera aim in target-local coordinates, independent of the label position. */
    focus?: Vector3;
    /** Fixed orientation overriding automatic aiming. */
    quaternion?: Quaternion;
}
/** Fired once per selection, with the destination index and its marker. */
export interface StoryPointChangeEvent {
    type: 'change';
    index: number;
    point: StoryPointMarker | ModelStoryPoint;
}
/**
 * Properties that can be passed to the {@link three-story-controls#StoryPointsControls} constructor
 */
export interface StoryPointsControlsProps {
    /** Wrap at either end instead of emitting ExitPOIs. Defaults to false. */
    cycle?: boolean;
    /** Use keyboard arrow keys as navigation, defaults to true */
    useKeyboard?: boolean;
    /** Dedicated text container for the selected point. */
    captionElement?: HTMLElement;
}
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
export declare class StoryPointsControls extends EventDispatcher<POIsControlsEventMap & {
    change: StoryPointChangeEvent;
}> implements BaseControls {
    readonly cameraRig: CameraRig;
    private keyboardAdaptor;
    private pois;
    private captionElement?;
    private annotations;
    private projected;
    private currentIndex;
    private upcomingIndex;
    private enabled;
    private cycle;
    private useKeyboard;
    constructor(cameraRig: CameraRig, pois?: (StoryPointMarker | ModelStoryPoint)[], props?: StoryPointsControlsProps);
    /** Last reached point. During a flight, use the change event for the selected destination. */
    getCurrentIndex(): number;
    nextPOI(): void;
    prevPOI(): void;
    /** Select the nearest registered ancestor. A world-space hit selects the closest anchor on that object. */
    goToObject(object: Object3D, hit?: Vector3): boolean;
    goToPOI(index: number): void;
    enable(): void;
    disable(): void;
    /** Project annotations into a positioned overlay with the same bounds as the canvas. */
    update(): void;
    isEnabled(): boolean;
    private setCurrent;
    private onElementClick;
    private updatePois;
    private onCameraStart;
    private onCameraUpdate;
    private onCameraEnd;
    private onKey;
}
//# sourceMappingURL=StoryPointsControls.d.ts.map