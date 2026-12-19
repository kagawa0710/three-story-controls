import { AnnotationPoint, AnnotationEditorOptions } from './settings';
/** Mounts a viewer and visual annotation editor in an isolated shadow root. */
export declare class AnnotationEditor {
    private instance;
    constructor(options: AnnotationEditorOptions);
    /** Return a copy of the saved annotations, excluding pending edits. */
    getPoints(): AnnotationPoint[];
    /** Refresh labels and the canvas after external transforms or animation. */
    update(): void;
    /** Release listeners and the panel without disposing caller-owned Three.js resources. */
    dispose(): void;
}
//# sourceMappingURL=index.d.ts.map