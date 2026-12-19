import { Camera, Scene } from 'three';
import { CameraRig } from './CameraRig';
import { ScrollStoryControls } from './controlschemes/ScrollStoryControls';
import type { StoryConfig } from './types/StoryConfig';
export interface ScrollStoryResult {
    controls: ScrollStoryControls;
    rig: CameraRig;
}
export declare function createScrollStory(config: StoryConfig, camera: Camera, scene: Scene, canvasElement: HTMLElement, scrollElement: HTMLElement, cameraData?: {
    animationClip?: any;
}): Promise<ScrollStoryResult>;
//# sourceMappingURL=ScrollStoryBuilder.d.ts.map