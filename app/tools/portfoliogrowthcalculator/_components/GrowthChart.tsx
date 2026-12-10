"use client"

import { CartesianGrid, Label, Line, LineChart, XAxis, YAxis } from "recharts"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { PeriodResult } from "../calculator"
import { formatPounds } from "./summary"
import { calculateXAxisScale, formatXAxisTick } from "./chartUtils"

type GrowthChartProps = {
  results: PeriodResult[]
  interval: string
}

const chartConfig = {
  nominal: {
    label: "Nominal Value",
    color: "#f97316", // orange-500
  },
  real: {
    label: "Real Value",
    color: "#3b82f6", // blue-500
  },
} satisfies ChartConfig

export function GrowthChart({ results, interval }: GrowthChartProps) {
  const { ticks, stepInPeriods } = calculateXAxisScale(results.length, interval)

  return (
    <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
      <LineChart
        data={results}
        margin={{
          top: 20,
          right: 30,
          left: 40,
          bottom: 40,
        }}
      >
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="period"
          ticks={ticks}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => formatXAxisTick(value, interval)}
        >
          <Label value="Time" offset={-20} position="insideBottom" />
        </XAxis>
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => `£${(value / 1000).toFixed(0)}k`}
        >
          <Label 
            value="Value (£)" 
            angle={-90} 
            position="insideLeft" 
            style={{ textAnchor: 'middle' }} 
            offset={-30}
          />
        </YAxis>
        <ChartTooltip
          cursor={{ stroke: '#e5e7eb', strokeWidth: 1 }}
          content={
            <ChartTooltipContent
              hideLabel={false}
              labelFormatter={(value) => formatXAxisTick(Number(value), interval)}
              formatter={(value, name, item) => (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div 
                      className="h-2 w-2 shrink-0 rounded-[2px]" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-bold text-black">{name}</span>
                  </div>
                  <span className="pl-4">{formatPounds(Number(value))}</span>
                </div>
              )}
            />
          }
        />
        <Line
          dataKey="nominal"
          type="monotone"
          stroke="var(--color-nominal)"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 0 }}
        />
        <Line
          dataKey="real"
          type="monotone"
          stroke="var(--color-real)"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 0 }}
        />
      </LineChart>
    </ChartContainer>
  )
}
