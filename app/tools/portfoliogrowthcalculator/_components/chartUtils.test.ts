import { describe, expect, it } from "vitest"
import { formatXAxisTick } from "./chartUtils"

describe("formatXAxisTick", () => {
    it("returns 'Start' for period 0", () => {
        expect(formatXAxisTick(0, "1 month")).toBe("Start")
    })

    it("stays in months if interval is '1 month'", () => {
        // 12 months (1 year)
        expect(formatXAxisTick(12, "1 month")).toBe("12m")
        // 24 months (2 years)
        expect(formatXAxisTick(24, "1 month")).toBe("24m")
        // 120 months (10 years)
        expect(formatXAxisTick(120, "1 month")).toBe("120m")
    })

    it("stays in months if interval is '3 months'", () => {
        // 4 periods of 3 months = 12 months
        expect(formatXAxisTick(4, "3 months")).toBe("12m")
        // 40 periods of 3 months = 120 months
        expect(formatXAxisTick(40, "3 months")).toBe("120m")
    })

    it("stays in weeks if interval is '1 week'", () => {
        // 52 weeks (1 year)
        expect(formatXAxisTick(52, "1 week")).toBe("52w")
        // 104 weeks (2 years)
        expect(formatXAxisTick(104, "1 week")).toBe("104w")
    })

    it("uses years if interval is '1 year'", () => {
        expect(formatXAxisTick(1, "1 year")).toBe("1y")
        expect(formatXAxisTick(10, "1 year")).toBe("10y")
        expect(formatXAxisTick(2.5, "1 year")).toBe("2.5y")
    })
})
