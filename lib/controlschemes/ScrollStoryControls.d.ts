import { BaseControls } from './BaseControls';
import type { EasingFunction, EasingSegment } from './ScrollControls';
import { CameraRig } from '../CameraRig';
import { EventDispatcher } from 'three';
export interface ScrollStorySection {
    id: string;
    content: string;
    position: string;
    placement: 'left' | 'right' | 'centre';
    width?: string;
    className?: string;
    /** Custom fade-in range as a percentage (e.g. 5 means 5% before position). Defaults to 5. */
    fadeInRange?: number;
    /** Custom fade-out proportion of the gap to the next section (0-1). Defaults to 0.4 for start, 0.6 for end. */
    fadeOutStart?: number;
    fadeOutEnd?: number;
    /** Custom background colour for this section */
    backgroundColor?: string;
    /** Custom text colour for this section */
    color?: string;
    /** Custom padding */
    padding?: string;
    /** Custom border radius */
    borderRadius?: string;
    /** Horizontal offset (overrides default 10vw) */
    offset?: string;
}
export interface SectionActiveEvent {
    type: 'sectionactive';
    sectionId: string;
    index: number;
}
export interface SectionInactiveEvent {
    type: 'sectioninactive';
    sectionId: string;
    index: number;
}
export type ScrollStoryEventMap = {
    sectionactive: SectionActiveEvent;
    sectioninactive: SectionInactiveEvent;
};
export interface ScrollStoryControlsProps {
    scrollElement: HTMLElement;
    sections: ScrollStorySection[];
    dampingFactor?: number;
    startOffset?: string;
    endOffset?: string;
    canvasFadeIn?: {
        start: string;
        end: string;
    };
    canvasFadeOut?: {
        start: string;
        end: string;
    };
    canvasElement?: HTMLElement;
    /** Easing function for camera animation progress */
    ease?: EasingFunction;
    /** Piecewise easing segments for camera animation */
    easeSegments?: EasingSegment[];
    /** Use CSS scroll-driven animations for caption fade when supported. Defaults to true. */
    useCSSAnimations?: boolean;
}
export declare class ScrollStoryControls extends EventDispatcher<ScrollStoryEventMap> implements BaseControls {
    readonly cameraRig: CameraRig;
    private scrollControls;
    private sectionElements;
    private sectionObserver;
    private activeSections;
    private useCSSAnimations;
    constructor(cameraRig: CameraRig, props: ScrollStoryControlsProps);
    enable(): void;
    disable(): void;
    update(time?: number): void;
    getSectionElement(id: string): HTMLElement | undefined;
    getActiveSections(): string[];
    dispose(): void;
    private setupIntersectionObserver;
    private createSectionElements;
    private buildScrollActions;
}
//# sourceMappingURL=ScrollStoryControls.d.ts.map