import type { PeriodResult } from "../calculator"

export type TimeScale = {
    unit: string
    factor: number
    label: string
}

export const SCALES: TimeScale[] = [
    { unit: "day", factor: 1 / 365, label: "1 day" },
    { unit: "week", factor: 7 / 365, label: "1 week" },
    { unit: "month", factor: 1 / 12, label: "1 month" },
    { unit: "quarter", factor: 3 / 12, label: "1 quarter" },
    { unit: "year", factor: 1, label: "1 year" },
    { unit: "year", factor: 2, label: "2 years" },
    { unit: "year", factor: 5, label: "5 years" },
    { unit: "year", factor: 10, label: "10 years" },
    { unit: "year", factor: 25, label: "25 years" },
]

export function getIntervalInYears(intervalLabel: string): number {
    switch (intervalLabel) {
        case "1 day": return 1 / 365
        case "1 week": return 1 / 52
        case "1 month": return 1 / 12
        case "3 months": return 3 / 12
        case "6 months": return 6 / 12
        case "1 year": return 1
        default: return 1 / 12 // fallback to month
    }
}

export function calculateXAxisScale(totalPeriods: number, intervalLabel: string) {
    const intervalInYears = getIntervalInYears(intervalLabel)
    const totalDurationInYears = (totalPeriods - 1) * intervalInYears // -1 because period 0 is start

    // Find the smallest scale that results in <= 10 divisions
    let selectedScale = SCALES[SCALES.length - 1]
    for (const scale of SCALES) {
        const divisions = totalDurationInYears / scale.factor
        if (divisions <= 10) {
            selectedScale = scale
            break
        }
    }

    const stepInPeriods = selectedScale.factor / intervalInYears
    const ticks: number[] = []
    
    // We want ticks at every step, starting from 0, up to totalPeriods - 1
    // Recharts usually handles dataKey=period, so ticks should be period numbers.
    // Ensure we don't have an infinite loop if stepInPeriods is 0 (shouldn't happen with SCALES)
    const step = Math.max(stepInPeriods, 1)
    for (let i = 0; i < totalPeriods; i += step) {
        ticks.push(Math.round(i))
    }

    // Ensure the last period is included if it's not already
    if (ticks[ticks.length - 1] !== totalPeriods - 1) {
        // Only if it doesn't exceed 10 divisions too much, or if we really want to see the end.
        // Actually, "no more than 10 divisions" is a hard rule.
        // If we add the last one, it might be 11.
        // Let's stick to the steps.
    }

    return {
        ticks: ticks.slice(0, 11), // Limit to 11 ticks (10 divisions)
        selectedScale,
        stepInPeriods
    }
}

export function formatXAxisTick(period: number, intervalLabel: string) {
    if (isNaN(period)) return ""
    if (period === 0) return "Start"
    
    const intervalInYears = getIntervalInYears(intervalLabel)
    const years = period * intervalInYears
    
    // Always prioritize years if it's a whole number or close to it
    if (years >= 0.999) {
        const roundedYears = Math.round(years * 10) / 10
        if (roundedYears % 1 === 0) {
            return `${roundedYears.toFixed(0)}y`
        }
        return `${roundedYears}y`
    }

    // If less than a year, try months
    const months = years * 12
    if (months >= 0.999) {
        const roundedMonths = Math.round(months * 10) / 10
        if (roundedMonths % 1 === 0) {
            return `${roundedMonths.toFixed(0)}m`
        }
        return `${roundedMonths}m`
    }

    // If less than a month, try weeks
    const weeks = years * 52
    if (weeks >= 0.999) {
        const roundedWeeks = Math.round(weeks * 10) / 10
        if (roundedWeeks % 1 === 0) {
            return `${roundedWeeks.toFixed(0)}w`
        }
        return `${roundedWeeks}w`
    }

    // Fallback to days
    const days = Math.round(years * 365)
    return `${days}d`
}
