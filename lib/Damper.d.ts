export interface DamperValues {
    /** A value to dampen, set to its initial state  */
    [key: string]: number | null;
}
export interface DamperProps {
    /**  Values to be dampened */
    values: DamperValues;
    /** Damping speed. When `useDeltaTime` is true, this is a rate constant in 1/seconds (higher = faster convergence). When `useDeltaTime` is false, this is a per-frame multiplier between 0 and 1. */
    dampingFactor: number;
    /** Amount of permitted error before a value is considered to have 'reached' its target. Defaults to 0.001 */
    epsilon?: number;
    /** Enable frame-rate independent damping using delta time. Defaults to false for backwards compatibility. */
    useDeltaTime?: boolean;
}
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
export declare class Damper {
    private dampingFactor;
    private epsilon;
    private values;
    private targetValues;
    private deltaValues;
    private hasReached;
    private useDeltaTime;
    private lastTime;
    constructor(props: DamperProps);
    /**
     * Update the damper, should generally be called on every frame.
     * When `useDeltaTime` is enabled, pass the current timestamp (from requestAnimationFrame or performance.now()).
     * @param time - Current timestamp in milliseconds (required when useDeltaTime is true)
     */
    update(time?: number): void;
    /**
     * Set the target values the damper needs to approach
     * @param target DamperValues the damper needs to approach
     */
    setTarget(target: DamperValues): void;
    /**
     * Increment/Decrement a specifc damper target value
     * @param key The key of the value to modify
     * @param value The amount to modify the target by
     */
    addToTarget(key: string, value: number): void;
    /**
     * Reset all damper values to the fiven number
     * @param value Number to reset all damper values to
     */
    resetAll(value: number): void;
    /**
     * Reset damper values as described by the given DamperValues object
     * @param values DamperValues object to reset the damper to
     */
    resetData(values: DamperValues): void;
    /**
     * Get the current values
     * @returns DamperValues object with the current values of the damper
     */
    getCurrentValues(): DamperValues;
    /**
     * Get the change in values since the last update call
     * @returns DamperValues object with the amount the values changed since the last `update()` call
     */
    getDeltaValues(): DamperValues;
    /**
     * Whether the damper has reached its target
     * @returns Whether the damper has reached its target (within permissible error range)
     */
    reachedTarget(): boolean;
}
//# sourceMappingURL=Damper.d.ts.map