"use client"

import * as React from "react"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import ParallaxHero from "@/components/parallax-hero"
import Background from "@/assets/background_6.jpg"
import { GrowthCalculatorForm, type CalculatorInputs } from "./_components/GrowthCalculatorForm"
import { ResultsSummary } from "./_components/ResultsSummary"
import { simulate, type PeriodResult } from "./calculator"

export default function PortfolioGrowthCalculatorPage() {
  const [results, setResults] = React.useState<PeriodResult[]>([])
  const [startValue, setStartValue] = React.useState(0)
  const [interval, setInterval] = React.useState("1 month")

  const handleCalculate = React.useCallback((inputs: CalculatorInputs, intervalLabel: string) => {
    let effectiveDuration = inputs.duration
    let effectiveInterval = intervalLabel
    let effectiveInputs = { ...inputs }

    // If duration is 1 and interval is monthly/quarterly/yearly, 
    // break it down to weeks/months to provide a better graph scale as requested.
    if (inputs.duration === 1) {
      if (intervalLabel === "1 month") {
        effectiveDuration = 4
        effectiveInterval = "1 week"
        effectiveInputs.returnRate = inputs.returnRate / 4
        effectiveInputs.inflationRate = inputs.inflationRate / 4
        effectiveInputs.contribution = inputs.contribution / 4
      } else if (intervalLabel === "3 months") {
        effectiveDuration = 3
        effectiveInterval = "1 month"
        effectiveInputs.returnRate = inputs.returnRate / 3
        effectiveInputs.inflationRate = inputs.inflationRate / 3
        effectiveInputs.contribution = inputs.contribution / 3
      } else if (intervalLabel === "6 months") {
        effectiveDuration = 6
        effectiveInterval = "1 month"
        effectiveInputs.returnRate = inputs.returnRate / 6
        effectiveInputs.inflationRate = inputs.inflationRate / 6
        effectiveInputs.contribution = inputs.contribution / 6
      } else if (intervalLabel === "1 year") {
        effectiveDuration = 12
        effectiveInterval = "1 month"
        effectiveInputs.returnRate = inputs.returnRate / 12
        effectiveInputs.inflationRate = inputs.inflationRate / 12
        effectiveInputs.contribution = inputs.contribution / 12
      }
    }

    const periods = Array.from({ length: effectiveDuration }, () => ({
      returnRate: effectiveInputs.returnRate,
      inflationRate: effectiveInputs.inflationRate,
      contribution: effectiveInputs.contribution,
    }))

    const simulationResults = simulate(inputs.startingValue, periods)
    setResults(simulationResults)
    setStartValue(inputs.startingValue)
    setInterval(effectiveInterval)
  }, [])

  return (
    <main className="min-h-screen">
      <Navbar />

      <ParallaxHero
        image={Background}
        title="Portfolio Growth Calculator"
        subtitle="Investment Strategy Tools"
      />

      <section className="py-20 px-6">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            <header className="mb-10 text-center">
              <p className="text-lg leading-relaxed text-gray-700">
                Visualize the growth of your portfolio over time, accounting for regular contributions, 
                expected returns, and inflation.
              </p>
            </header>

            <GrowthCalculatorForm onCalculate={handleCalculate} />
            
            <ResultsSummary results={results} startValue={startValue} interval={interval} />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}