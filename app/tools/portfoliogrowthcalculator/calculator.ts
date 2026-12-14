/** The assumptions for one interval. Rates are decimals: 0.09 means 9%. */
export type Period = {
    returnRate: number
    inflationRate: number
    contribution: number
}

/** The portfolio after one interval. Values are full precision; round only for display. */
export type PeriodResult = {
    /** 0 is the starting point, 1 is the end of the first interval, and so on. */
    period: number
    /** Pounds in the portfolio. */
    nominal: number
    /** Nominal value in today's money. */
    real: number
    /** Total contributions added so far. */
    totalContributed: number
    /**
     * Cumulative inflation index: the product of (1 + inflation) so far, starting at 1.
     * Kept so a continuous run can carry on from its last result. It can't be worked out
     * from nominal ÷ real, because both are £0 when a run starts from £0.
     */
    inflationIndex: number
}

/** Longest continuous run allowed before the user must reset (section 5). */
export const MAX_INTERVALS = 600

/** The starting point of a run (period 0). */
export function start(startValue: number): PeriodResult {
    return { period: 0, nominal: startValue, real: startValue, totalContributed: 0, inflationIndex: 1 }
}

/**
 * Simulates one interval from the previous result, following section 6, in this order:
 *   1. apply the return:       value = previous × (1 + return)
 *   2. add the contribution:   value = value + contribution   (end of the interval)
 *   3. update the index:       index = previous index × (1 + inflation)
 *   4. real value:             real = value ÷ index
 * Nothing is rounded here; round only for display.
 */
export function step(previous: PeriodResult, p: Period): PeriodResult {
    const nominal = previous.nominal * (1 + p.returnRate) + p.contribution
    const inflationIndex = previous.inflationIndex * (1 + p.inflationRate)
    return {
        period: previous.period + 1,
        nominal,
        real: nominal / inflationIndex,
        totalContributed: previous.totalContributed + p.contribution,
        inflationIndex,
    }
}

/**
 * Runs the simulation described in section 6 of the concept document.
 * Returns one result per interval, starting with period 0 (the starting value).
 *
 * Fixed-duration mode passes the same Period once per interval. Each Period can
 * differ, so this also replays a whole continuous run (see example B).
 */
export function simulate(startValue: number, periods: Period[]): PeriodResult[] {
    const results = [start(startValue)]
    for (const p of periods) results.push(step(results[results.length - 1], p))
    return results
}

/** True while a continuous run may take another step (Continue stays enabled). */
export function canContinue(results: PeriodResult[]): boolean {
    return results.length - 1 < MAX_INTERVALS
}

/**
 * Continuous mode, Continue: simulates the next interval with the assumptions the user
 * has chosen for it and returns a new list with that interval added. Earlier intervals
 * are never changed and the input list is not modified, so it can be React state as is.
 * Reset is simply starting again from [start(startValue)].
 *
 * Throws once the run has reached MAX_INTERVALS; check canContinue() first.
 */
export function continueRun(results: PeriodResult[], next: Period): PeriodResult[] {
    if (results.length === 0) throw new Error("A run must begin with start(startValue)")
    if (!canContinue(results)) {
        throw new Error(`A continuous run is limited to ${MAX_INTERVALS} intervals; reset to start again`)
    }
    return [...results, step(results[results.length - 1], next)]
}
