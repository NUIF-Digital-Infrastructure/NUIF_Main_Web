"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { PeriodResult } from "../calculator"
import { formatPounds } from "./summary"

import { formatXAxisTick } from "./chartUtils"

type GrowthTableProps = {
  results: PeriodResult[]
  interval: string
}

export function GrowthTable({ results, interval }: GrowthTableProps) {
  return (
    <div className="rounded-md border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Time</TableHead>
            <TableHead>Rate of Return</TableHead>
            <TableHead>Inflation</TableHead>
            <TableHead>Contribution</TableHead>
            <TableHead>Nominal Value</TableHead>
            <TableHead>Real Value</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.map((row) => (
            <TableRow key={row.period}>
              <TableCell className="font-medium">
                {formatXAxisTick(row.period, interval)}
              </TableCell>
              <TableCell>
                {row.period === 0 ? "-" : `${(row.returnRate * 100).toFixed(2)}%`}
              </TableCell>
              <TableCell>
                {row.period === 0 ? "-" : `${(row.inflationRate * 100).toFixed(2)}%`}
              </TableCell>
              <TableCell>
                {row.period === 0 ? "-" : formatPounds(row.contribution)}
              </TableCell>
              <TableCell>{formatPounds(row.nominal)}</TableCell>
              <TableCell>{formatPounds(row.real)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
