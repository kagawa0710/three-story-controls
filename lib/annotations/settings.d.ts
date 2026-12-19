import type { Object3D, WebGLRenderer } from 'three';
import type { CameraRig } from '../CameraRig';
export declare const colors: {
    amber: string[];
    mint: string[];
    sky: string[];
    rose: string[];
    lilac: string[];
};
export interface AnnotationView {
    /** Key in the targets map. */
    target: string;
    /** Camera position in world coordinates. */
    position: [number, number, number];
    /** Aim in target-local coordinates. Defaults to the origin. */
    focus?: [number, number, number];
    title: string;
    caption: string;
}
export interface AnnotationPoint extends AnnotationView {
    /** Label position in target-local coordinates. */
    anchor: [number, number, number];
    color: 'amber' | 'mint' | 'sky' | 'rose' | 'lilac';
    side: 'left' | 'right';
    visible: boolean;
}
export interface AnnotationEditorOptions {
    /** A dedicated element with a nonzero height. */
    container: HTMLElement;
    /** Use a perspective camera. The editor controls its pose and projection while mounted. */
    rig: CameraRig;
    /** The editor mounts this renderer's canvas and sizes it to the viewport. */
    renderer: WebGLRenderer;
    /** Stable keys mapped to pickable meshes or groups in the rig's scene. */
    targets: Record<string, Object3D>;
    overview: AnnotationView;
    /** Initial labels and reset defaults. */
    points?: readonly AnnotationPoint[];
    /** Optional heading for the overview, independent of its chapter title. */
    title?: string;
    /** Distance from a newly picked point. Defaults to 30 percent of its distance from the overview camera. */
    focusDistance?: number;
    /** Enable local persistence and cross-tab sync for this key. */
    storageKey?: string;
    /** Hide the editor and show only the viewer. */
    readOnly?: boolean;
    startEditing?: boolean;
    onSave?: (points: AnnotationPoint[]) => void;
    onModeChange?: (mode: 'edit' | 'read' | 'preview') => void;
    /** Enable local file selection and drop handling in edit mode. */
    onOpenModel?: (files: File[]) => Promise<void>;
    /** Provide viewer HTML for the current draft to enable copying and downloading. */
    generateCode?: (points: AnnotationPoint[]) => string | Promise<string>;
    /** Model filename displayed in the editor. */
    modelName?: string;
    homeUrl?: string;
    sourceUrl?: string;
}
export declare const maxPoints = 20;
export declare function validView(view: AnnotationView, targets: Record<string, Object3D>): boolean;
/** Parse version 1 annotation JSON, checking coordinates and matching target keys. */
export declare function parseAnnotations(json: string, targets: Record<string, Object3D>): AnnotationPoint[];
/** Export the same versioned JSON format as the editor's download action. */
export declare function serializeAnnotations(points: readonly AnnotationPoint[]): string;
//# sourceMappingURL=settings.d.ts.map