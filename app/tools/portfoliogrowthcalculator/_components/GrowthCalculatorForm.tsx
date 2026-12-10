"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Info } from "lucide-react"
import { validateInputs } from "../validation"
import { formatPounds } from "./summary"

export type CalculatorInputs = {
  startingValue: number
  returnRate: number
  inflationRate: number
  contribution: number
  duration: number
}

type GrowthCalculatorFormProps = {
  onCalculate: (inputs: CalculatorInputs, intervalLabel: string) => void
}

export function GrowthCalculatorForm({ onCalculate }: GrowthCalculatorFormProps) {
  const [startingValue, setStartingValue] = React.useState("")
  const [returnRate, setReturnRate] = React.useState("")
  const [inflationRate, setInflationRate] = React.useState("")
  const [contribution, setContribution] = React.useState("")
  const [duration, setDuration] = React.useState("")
  const [interval, setInterval] = React.useState("1 month")
  const [isFixedDuration, setIsFixedDuration] = React.useState(true)

  const [errors, setErrors] = React.useState<{ [key: string]: string }>({})

  const handleCalculateClick = () => {
    const result = validateInputs(
      startingValue,
      returnRate,
      inflationRate,
      contribution,
      duration,
      isFixedDuration
    )

    setErrors(result.errors)

    if (result.isValid) {
      onCalculate(result.parsedValues, interval)
    }
  }

  const handleStartingValueChange = (val: string) => {
    if (val === "" || parseFloat(val) >= 0) {
      setStartingValue(val)
    }
  }

  const handleReturnRateChange = (val: string) => {
    if (val === "" || val === "-" || parseFloat(val) > -100) {
      setReturnRate(val)
    }
  }

  const handleInflationRateChange = (val: string) => {
    if (val === "" || val === "-" || parseFloat(val) > -100) {
      setInflationRate(val)
    }
  }

  const handleContributionChange = (val: string) => {
    if (val === "" || parseFloat(val) >= 0) {
      setContribution(val)
    }
  }

  const handleDurationChange = (val: string) => {
    if (val === "" || parseInt(val) >= 0) {
      setDuration(val)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+"].includes(e.key)) {
      e.preventDefault()
    }
  }

  const intervals = [
    { label: "1 week", value: "1 week", multiplier: 52 },
    { label: "1 month", value: "1 month", multiplier: 12 },
    { label: "3 months", value: "3 months", multiplier: 4 },
    { label: "6 months", value: "6 months", multiplier: 2 },
    { label: "1 year", value: "1 year", multiplier: 1 },
  ]

  const currentMultiplier = intervals.find(i => i.value === interval)?.multiplier || 1

  const getAnnualReturn = () => {
    const rate = parseFloat(returnRate)
    if (isNaN(rate)) return null
    // Simple annualization for the tooltip hint as requested
    return (rate * currentMultiplier).toFixed(2)
  }

  const getAnnualInflation = () => {
    const rate = parseFloat(inflationRate)
    if (isNaN(rate)) return null
    return (rate * currentMultiplier).toFixed(2)
  }

  const getAnnualContribution = () => {
    const amount = parseFloat(contribution)
    if (isNaN(amount)) return null
    return formatPounds(amount * currentMultiplier)
  }

  return (
    <TooltipProvider>
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Calculator Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Starting Value */}
            <div className="space-y-2">
              <Label htmlFor="startingValue">Starting Value</Label>
              <Input
                id="startingValue"
                type="number"
                placeholder="0.00"
                value={startingValue}
                onChange={(e) => handleStartingValueChange(e.target.value)}
                onKeyDown={handleKeyDown}
                className={errors.startingValue ? "border-red-500" : ""}
              />
              {errors.startingValue && (
                <p className="text-sm text-red-500">{errors.startingValue}</p>
              )}
            </div>

            {/* Interval */}
            <div className="space-y-2">
              <Label htmlFor="interval">Interval</Label>
              <Select value={interval} onValueChange={setInterval}>
                <SelectTrigger id="interval">
                  <SelectValue placeholder="Select interval" />
                </SelectTrigger>
                <SelectContent className={"bg-white"}>
                  {intervals.map((int) => (
                    <SelectItem key={int.value} value={int.value}>
                      {int.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Return */}
            <div className="space-y-2">
              <Label htmlFor="return">Return (% per {interval})</Label>
              <Input
                id="return"
                type="number"
                placeholder="0.00"
                value={returnRate}
                onChange={(e) => handleReturnRateChange(e.target.value)}
                onKeyDown={handleKeyDown}
                className={errors.returnRate ? "border-red-500" : ""}
              />
              {errors.returnRate && (
                <p className="text-sm text-red-500">{errors.returnRate}</p>
              )}
              {getAnnualReturn() !== null && interval !== "1 year" && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center text-xs text-muted-foreground cursor-help w-fit">
                      <Info className="w-3 h-3 mr-1" />
                      Equivalent to {getAnnualReturn()}% per year
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Calculated as: {returnRate}% × {currentMultiplier} periods</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>

            {/* Inflation */}
            <div className="space-y-2">
              <Label htmlFor="inflation">Inflation (% per {interval})</Label>
              <Input
                id="inflation"
                type="number"
                placeholder="0.00"
                value={inflationRate}
                onChange={(e) => handleInflationRateChange(e.target.value)}
                onKeyDown={handleKeyDown}
                className={errors.inflationRate ? "border-red-500" : ""}
              />
              {errors.inflationRate && (
                <p className="text-sm text-red-500">{errors.inflationRate}</p>
              )}
              {getAnnualInflation() !== null && interval !== "1 year" && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center text-xs text-muted-foreground cursor-help w-fit">
                      <Info className="w-3 h-3 mr-1" />
                      Equivalent to {getAnnualInflation()}% per year
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Calculated as: {inflationRate}% × {currentMultiplier} periods</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>

            {/* Contribution */}
            <div className="space-y-2">
              <Label htmlFor="contribution">Contribution</Label>
              <Input
                id="contribution"
                type="number"
                placeholder="0.00"
                value={contribution}
                onChange={(e) => handleContributionChange(e.target.value)}
                onKeyDown={handleKeyDown}
                className={errors.contribution ? "border-red-500" : ""}
              />
              {errors.contribution && (
                <p className="text-sm text-red-500">{errors.contribution}</p>
              )}
              {getAnnualContribution() !== null && interval !== "1 year" && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center text-xs text-muted-foreground cursor-help w-fit">
                      <Info className="w-3 h-3 mr-1" />
                      Equivalent to {getAnnualContribution()} per year
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Calculated as: {formatPounds(parseFloat(contribution))} × {currentMultiplier} periods</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>

          {/* Mode (Fixed Duration Switch) */}
          <div className="flex items-center space-x-2 pt-8">
            <Switch
              id="duration-mode"
              checked={isFixedDuration}
              onCheckedChange={setIsFixedDuration}
            />
            <Label htmlFor="duration-mode">Fixed Duration Mode</Label>
          </div>

          {/* Duration (shown only in fixed-duration mode) */}
          {isFixedDuration ? (
            <div className="space-y-2">
              <Label htmlFor="duration">Duration ({interval}s)</Label>
              <Input
                id="duration"
                type="number"
                placeholder="12"
                value={duration}
                onChange={(e) => handleDurationChange(e.target.value)}
                onKeyDown={handleKeyDown}
                className={errors.duration ? "border-red-500" : ""}
              />
              {errors.duration && (
                <p className="text-sm text-red-500">{errors.duration}</p>
              )}
            </div>
          ) : (
            <div className="flex items-end pb-1">
               <p className="text-sm text-muted-foreground">Unlimited mode not implemented yet.</p>
            </div>
          )}
        </div>

        <div className="pt-4">
          <Button 
            className="w-full text-white" 
            onClick={handleCalculateClick}
          >
            Calculate
          </Button>
        </div>
      </CardContent>
    </Card>
    </TooltipProvider>
  )
}
