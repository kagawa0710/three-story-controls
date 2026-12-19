import type { AnnotationPoint, AnnotationEditorOptions } from './settings';
export declare function createPanel(root: ShadowRoot, options: AnnotationEditorOptions, signal: AbortSignal, render: (points: AnnotationPoint[], editing: boolean, initial: number) => void, updateLabel: (index: number, point: AnnotationPoint) => void): {
    start(): void;
    getPoints(): AnnotationPoint[];
    follow(i: number): void;
    current: () => AnnotationPoint;
    capture(view: Pick<AnnotationPoint, "position" | "focus">): void;
    readonly picking: "add" | "move";
    place(location: Pick<AnnotationPoint, "target" | "position" | "anchor" | "focus" | "side">): void;
    miss(): void;
};
//# sourceMappingURL=panel.d.ts.map