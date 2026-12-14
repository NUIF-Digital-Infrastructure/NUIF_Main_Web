import { beforeAll, describe, expect, it } from "vitest"
import {
    MAX_INTERVALS,
    canContinue,
    continueRun,
    simulate,
    start,
    type Period,
    type PeriodResult,
} from "./calculator"

// Worked examples from section 8 of the concept document.
// The calculator must reproduce every figure to the penny.

describe("Example A: fixed duration, yearly", () => {
    // £10,000 start, 9% return, 1.5% inflation, £500 contribution, 5 years
    const year: Period = { returnRate: 0.09, inflationRate: 0.015, contribution: 500 }
    let results: PeriodResult[]

    beforeAll(() => {
        results = simulate(10_000, Array(5).fill(year))
    })

    it("returns the starting point plus one result per year", () => {
        expect(results).toHaveLength(6)
    })

    it.each([
        // period, nominal,  real
        [0, 10_000.0, 10_000.0],
        [1, 11_400.0, 11_231.53],
        [2, 12_926.0, 12_546.77],
        [3, 14_589.34, 13_952.03],
        [4, 16_402.38, 15_454.06],
        [5, 18_378.59, 17_060.12],
    ])("year %i", (period, nominal, real) => {
        // toBeCloseTo(x, 2) passes when the value is within half a penny of x
        expect(results[period].nominal).toBeCloseTo(nominal, 2)
        expect(results[period].real).toBeCloseTo(real, 2)
    })

    it("totals the contributions", () => {
        expect(results[5].totalContributed).toBe(2_500)
    })
})

describe("Example B: continuous, assumptions changed twice", () => {
    // £10,000 start, yearly interval, stepped one year at a time with Continue
    const year1: Period = { returnRate: 0.09, inflationRate: 0.015, contribution: 500 }
    const year2: Period = { returnRate: -0.04, inflationRate: 0.02, contribution: 500 }
    const year3: Period = { returnRate: 0.11, inflationRate: 0.02, contribution: 1_000 }
    let results: PeriodResult[]

    beforeAll(() => {
        results = [start(10_000)]
        for (const year of [year1, year2, year3]) results = continueRun(results, year)
    })

    it("returns the starting point plus one result per year", () => {
        expect(results).toHaveLength(4)
    })

    it.each([
        // period, nominal,  real
        [0, 10_000.0, 10_000.0],
        [1, 11_400.0, 11_231.53],
        [2, 11_444.0, 11_053.8],
        [3, 13_702.84, 12_976.1],
    ])("year %i", (period, nominal, real) => {
        expect(results[period].nominal).toBeCloseTo(nominal, 2)
        expect(results[period].real).toBeCloseTo(real, 2)
    })

    it("divides year 3 by every year's inflation, not a single rate", () => {
        expect(results[3].inflationIndex).toBeCloseTo(1.015 * 1.02 * 1.02, 12)
    })

    it("totals the contributions", () => {
        expect(results[3].totalContributed).toBe(2_000)
    })

    it("gives the same figures as simulate() given the same periods", () => {
        expect(results).toEqual(simulate(10_000, [year1, year2, year3]))
    })
})

describe("Example C: fixed duration, monthly", () => {
    // £10,000 start, 0.75% return, 0.2% inflation, £100 contribution, 12 months.
    // The spec lists months 1-3, 6 and 12; the rest come from the section 6 rules.
    const month: Period = { returnRate: 0.0075, inflationRate: 0.002, contribution: 100 }
    let results: PeriodResult[]

    beforeAll(() => {
        results = simulate(10_000, Array(12).fill(month))
    })

    it("returns the starting point plus one result per month", () => {
        expect(results).toHaveLength(13)
    })

    it.each([
        // period, nominal,  real
        [0, 10_000.0, 10_000.0],
        [1, 10_175.0, 10_154.69],
        [2, 10_351.31, 10_310.03],
        [3, 10_528.95, 10_466.03],
        [4, 10_707.91, 10_622.68],
        [5, 10_888.22, 10_779.99],
        [6, 11_069.89, 10_937.97],
        [7, 11_252.91, 11_096.62],
        [8, 11_437.31, 11_255.95],
        [9, 11_623.09, 11_415.95],
        [10, 11_810.26, 11_576.63],
        [11, 11_998.84, 11_738.0],
        [12, 12_188.83, 11_900.06],
    ])("month %i", (period, nominal, real) => {
        expect(results[period].nominal).toBeCloseTo(nominal, 2)
        expect(results[period].real).toBeCloseTo(real, 2)
    })

    it("totals the contributions", () => {
        expect(results[12].totalContributed).toBe(1_200)
    })
})

describe("Continuous mode", () => {
    const year: Period = { returnRate: 0.05, inflationRate: 0.02, contribution: 100 }

    it("leaves earlier intervals untouched when continuing", () => {
        const before = [start(1_000)]
        const after = continueRun(before, year)

        expect(before).toHaveLength(1)
        expect(after[0]).toBe(before[0])
        expect(after).toHaveLength(2)
    })

    it("resets by starting again from the starting value", () => {
        const run = continueRun(continueRun([start(1_000)], year), year)
        const reset = [start(1_000)]

        expect(run).toHaveLength(3)
        expect(reset).toEqual([{ period: 0, nominal: 1_000, real: 1_000, totalContributed: 0, inflationIndex: 1 }])
    })

    it(`stops at ${MAX_INTERVALS} intervals`, () => {
        let results = [start(1_000)]
        for (let i = 0; i < MAX_INTERVALS; i++) results = continueRun(results, year)

        expect(results).toHaveLength(MAX_INTERVALS + 1)
        expect(canContinue(results)).toBe(false)
        expect(() => continueRun(results, year)).toThrow()
    })

    it("allows continuing before the limit", () => {
        expect(canContinue([start(1_000)])).toBe(true)
    })

    it("keeps real value correct when the run starts from £0", () => {
        const results = continueRun([start(0)], { returnRate: 0.1, inflationRate: 0.1, contribution: 100 })
        const next = continueRun(results, { returnRate: 0, inflationRate: 0, contribution: 0 })

        expect(next[2].nominal).toBe(100)
        expect(next[2].real).toBeCloseTo(100 / 1.1, 10)
    })
})

describe("Edge cases", () => {
    it("grows only by contributions when return and inflation are both 0%", () => {
        const flat: Period = { returnRate: 0, inflationRate: 0, contribution: 100 }
        const results = simulate(1_000, Array(3).fill(flat))

        expect(results[3].nominal).toBe(1_300)
        expect(results[3].real).toBe(1_300)
    })

    it("ends with real value above nominal under deflation", () => {
        const p: Period = { returnRate: 0.05, inflationRate: -0.02, contribution: 0 }
        const results = simulate(1_000, Array(3).fill(p))

        expect(results[3].real).toBeGreaterThan(results[3].nominal)
    })

    it("reduces the value with a negative return, even after the contribution", () => {
        const results = simulate(11_400, [{ returnRate: -0.04, inflationRate: 0, contribution: 500 }])

        expect(results[1].nominal).toBeCloseTo(11_444, 10)
    })
})
