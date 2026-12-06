"use client"

import { Area, AreaChart, CartesianGrid, Pie, PieChart, XAxis, YAxis } from "recharts"
import { useFormatter, useTranslations } from "next-intl"

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { PropertyStatus } from "@/lib/types/property"
import { propertyStatuses, statusStyles } from "./admin-ui"

export default function OverviewCharts({
  counts, trend, total,
}: {
  counts: Record<PropertyStatus, number>
  trend: { month: string; purchased: number }[]
  total: number
}) {
  const t = useTranslations("Admin")
  const statuses = useTranslations("OwnerOverview.statuses")
  const format = useFormatter()
  const distribution = propertyStatuses.map(status => ({
    name: statuses(status),
    value: counts[status],
    fill: statusStyles[status].color,
  }))
  const trendData = trend.map(point => ({
    ...point,
    month: format.dateTime(new Date(point.month), { month: "short", timeZone: "UTC" }),
  }))
  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <section className="min-w-0 rounded-xl border border-border bg-white p-5" aria-labelledby="status-chart-heading">
        <h2 id="status-chart-heading" className="font-heading text-lg font-semibold text-primary">{t("distribution")}</h2>
        <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
          <div className="relative size-48 shrink-0">
            {total > 0 ? (
              <ChartContainer config={{ value: { label: t("totalProperties") } }} className="size-full" aria-label={t("distribution")}>
                <PieChart accessibilityLayer>
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <Pie data={distribution.filter(item => item.value > 0)} dataKey="value" nameKey="name" innerRadius={63} outerRadius={90} strokeWidth={2} isAnimationActive={false} />
                </PieChart>
              </ChartContainer>
            ) : <div className="m-1 size-44 rounded-full border-[26px] border-muted" />}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <strong className="text-2xl text-primary">{format.number(total)}</strong>
              <span className="mt-1 text-xs text-muted-foreground">{t("propertiesLabel")}</span>
            </div>
          </div>
          <ul className="w-full space-y-3 text-xs sm:max-w-56">
            {distribution.map(item => (
              <li key={item.name} className="flex items-center gap-2">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.fill }} aria-hidden="true" />
                <span className="flex-1">{item.name}</span>
                <span className="font-semibold text-primary">{format.number(item.value)}</span>
                <span className="w-10 text-right text-muted-foreground">{format.number(total ? item.value / total : 0, { style: "percent", maximumFractionDigits: 0 })}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="min-w-0 rounded-xl border border-border bg-white p-5" aria-labelledby="trend-chart-heading">
        <h2 id="trend-chart-heading" className="font-heading text-lg font-semibold text-primary">{t("acquisitionTrend")}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{t("trendHint")}</p>
        <ChartContainer config={{ purchased: { label: t("purchased"), color: "#0D9C78" } }} className="mt-5 h-48 w-full" aria-label={t("acquisitionTrend")}>
          <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -22, bottom: 0 }} accessibilityLayer>
            <defs>
              <linearGradient id="admin-acquisition-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A8E6CF" stopOpacity={0.8} />
                <stop offset="100%" stopColor="#A8E6CF" stopOpacity={0.12} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} domain={[0, "auto"]} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area type="linear" dataKey="purchased" stroke="#0D9C78" fill="url(#admin-acquisition-fill)" strokeWidth={2} dot={{ r: 3, fill: "white", stroke: "#0D9C78" }} isAnimationActive={false} />
          </AreaChart>
        </ChartContainer>
      </section>
    </div>
  )
}
