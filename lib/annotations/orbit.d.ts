import { Vector3 } from 'three';
import { CameraRig } from '../CameraRig';
export declare function createOrbit(viewport: HTMLElement, rig: CameraRig, enabled: () => boolean, changed: () => void, signal: AbortSignal): {
    set(eye: Vector3, aim: Vector3): void;
    zoom: (factor: number) => void;
    focus: Vector3;
    readonly dragged: boolean;
};
//# sourceMappingURL=orbit.d.ts.map