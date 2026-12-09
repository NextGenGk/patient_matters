'use client'

import * as React from 'react'

// --- vizcn palette (lib/palette.ts inlined for 21st.dev; canonical registry: https://vibecoding.tech/vizcn) ---
const CATEGORICAL = [
  '#22854a', // forest.500
  '#2ea05a', // forest.400
  '#1d6b3c', // forest.600
  '#16522e', // forest.700
  '#76c597', // sage.400
  '#103d22', // forest.800
  '#0a2e1a', // forest.900
  '#a4dcba', // sage.300
] as const
function seriesColor(i: number): string {
  return CATEGORICAL[((i % CATEGORICAL.length) + CATEGORICAL.length) % CATEGORICAL.length]
}
// --- end palette ---

/**
 * PairedBars — grouped vertical bars for two measurements per subject.
 */

const MONO = 'ui-monospace, SFMono-Regular, monospace'

export type PairedBarMeasure = {
  label: string
  value: number
  valueLabel?: string
  color?: string
  summary?: string
}

export type PairedBarGroup = {
  label: string
  color?: string
  a?: PairedBarMeasure
  b?: PairedBarMeasure
  measures?: PairedBarMeasure[]
}

export function PairedBars({
  groups,
  max,
  unit = '',
  ticks,
  barLabel,
  activePlatform,
  onSelectPlatform,
  inView = true,
}: {
  groups: PairedBarGroup[]
  max?: number
  unit?: string
  ticks?: number[]
  barLabel?: string
  activePlatform?: string | null
  onSelectPlatform?: (label: string | null) => void
  inView?: boolean
}) {
  const [hoveredGroup, setHoveredGroup] = React.useState<number | null>(null)
  const [hoveredPlatform, setHoveredPlatform] = React.useState<string | null>(null)

  const getMeasures = (group: PairedBarGroup): PairedBarMeasure[] => {
    if (group.measures && group.measures.length > 0) return group.measures
    return [group.a, group.b].filter((m): m is PairedBarMeasure => Boolean(m))
  }

  const dataMax = Math.max(
    ...groups.flatMap((group) => getMeasures(group).map((m) => m.value)),
    1,
  )
  const axisMax = max && max > 0 ? max : dataMax
  const axisTicks = ticks ?? [0, axisMax / 3, (axisMax * 2) / 3, axisMax]
  const pct = (value: number) => Math.max(0, Math.min(100, (value / axisMax) * 100))
  const formatTick = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(1))

  const firstMeasures = groups[0] ? getMeasures(groups[0]) : []
  const isMultiSeries = firstMeasures.length > 2
  const focusedPlatform = hoveredPlatform ?? activePlatform ?? null
  const activeGroup = hoveredGroup !== null ? groups[hoveredGroup] : null

  return (
    <div className="overflow-x-auto border-y border-[var(--vz-ink,#0a2e1a)] py-6 text-[var(--vz-ink,#0a2e1a)] [font-variant-numeric:tabular-nums]">
      <div className={isMultiSeries ? 'min-w-[920px]' : 'min-w-[760px]'}>
        {/* Top Header & Legend */}
        <div
          className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--vz-grid,#c6ebd6)] pb-3 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--vz-muted,#1d6b3c)]"
          style={{ fontFamily: MONO }}
        >
          <span>{barLabel || 'aspect comparison'}</span>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 normal-case tracking-normal text-xs font-semibold text-forest-900">
            {firstMeasures.map((measure, idx) => {
              const isSelected = activePlatform === measure.label
              const isDimmed = focusedPlatform !== null && focusedPlatform !== measure.label
              return (
                <button
                  key={measure.label}
                  type="button"
                  onMouseEnter={() => setHoveredPlatform(measure.label)}
                  onMouseLeave={() => setHoveredPlatform(null)}
                  onClick={() =>
                    onSelectPlatform?.(isSelected ? null : measure.label)
                  }
                  className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-sage-100 ring-1 ring-forest-500/40'
                      : 'hover:bg-sage-50'
                  } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
                >
                  <span
                    className="h-3 w-3 rounded-xs border border-forest-700/15"
                    style={{
                      backgroundColor: measure.color ?? (idx === 0 ? '#22854a' : seriesColor(idx)),
                      opacity: !measure.color && idx > 0 ? 0.45 : 1,
                    }}
                  />
                  <span>{measure.label}</span>
                  {measure.summary && (
                    <span className="text-[11px] font-medium text-forest-700/75" style={{ fontFamily: MONO }}>
                      ({measure.summary})
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Vertical Chart Area */}
        <div className="flex gap-4">
          {/* Y-Axis Ticks */}
          <div
            className="relative h-[240px] w-12 shrink-0 text-right text-xs font-medium text-[var(--vz-muted,#1d6b3c)]"
            style={{ fontFamily: MONO }}
          >
            {axisTicks.map((tick, index) => (
              <span
                key={`${tick}-${index}`}
                className="absolute right-0 -translate-y-1/2"
                style={{ bottom: `${(tick / axisMax) * 100}%` }}
              >
                {formatTick(tick)}
                {index === axisTicks.length - 1 ? unit : ''}
              </span>
            ))}
          </div>

          {/* Plot Grid + Paired Vertical Bars */}
          <div className="flex-1">
            <div className="relative h-[240px] border-b border-[var(--vz-ink,#0a2e1a)]">
              {/* Horizontal Gridlines */}
              <div aria-hidden className="pointer-events-none absolute inset-0">
                {axisTicks
                  .filter((tick) => tick > 0)
                  .map((tick) => (
                    <span
                      key={tick}
                      className="absolute inset-x-0 border-t border-[var(--vz-grid,#c6ebd6)]"
                      style={{ bottom: `${(tick / axisMax) * 100}%` }}
                    />
                  ))}
              </div>

              {/* Grouped Vertical Columns */}
              <div
                className="relative z-10 grid h-full gap-3 px-2"
                style={{
                  gridTemplateColumns: `repeat(${groups.length}, minmax(${isMultiSeries ? '104px' : '76px'}, 1fr))`,
                }}
              >
                {groups.map((group, groupIndex) => {
                  const groupColor = group.color ?? seriesColor(groupIndex)
                  const measures = getMeasures(group)
                  const isGroupHovered = hoveredGroup === groupIndex
                  return (
                    <div
                      key={`${group.label}-${groupIndex}`}
                      onMouseEnter={() => setHoveredGroup(groupIndex)}
                      onMouseLeave={() => setHoveredGroup(null)}
                      className={`flex h-full items-end justify-center rounded-t-xl px-1 transition-colors duration-200 ${
                        isMultiSeries ? 'gap-1.5' : 'gap-2.5'
                      } ${isGroupHovered ? 'bg-sage-50/90' : ''}`}
                    >
                      {measures.map((measure, measureIndex) => {
                        const valueLabel = measure.valueLabel ?? `${measure.value}${unit}`
                        const barHeight = pct(measure.value)
                        const barColor = measure.color ?? groupColor
                        const isDimmed =
                          focusedPlatform !== null && focusedPlatform !== measure.label
                        const baseOpacity = measure.color ? 1 : measureIndex === 0 ? 1 : 0.45
                        const barOpacity = isDimmed ? baseOpacity * 0.25 : baseOpacity
                        return (
                          <div
                            key={`${measure.label}-${measureIndex}`}
                            onMouseEnter={() => setHoveredPlatform(measure.label)}
                            onMouseLeave={() => setHoveredPlatform(null)}
                            className="relative flex h-full flex-col items-center justify-end cursor-pointer"
                            title={`${group.label} · ${measure.label} · ${valueLabel}`}
                          >
                            <span
                              className={`mb-1.5 font-bold whitespace-nowrap transition-opacity duration-200 ${
                                isMultiSeries
                                  ? measure.value > 0
                                    ? 'text-[11px] text-forest-900'
                                    : 'text-[11px] text-forest-700/45'
                                  : 'text-[11px] text-forest-900'
                              } ${isDimmed ? 'opacity-30' : 'opacity-100'}`}
                              style={{ fontFamily: MONO }}
                            >
                              {isMultiSeries
                                ? measure.value > 0
                                  ? '✓'
                                  : '–'
                                : `${measure.value}${unit}`}
                            </span>
                            <div
                              className={`${
                                isMultiSeries ? 'w-4 sm:w-5' : 'w-8 sm:w-10'
                              } rounded-t-md transition-all duration-700 ease-out border border-forest-900/10 ${
                                isGroupHovered && measure.value > 0 ? 'brightness-105 shadow-sm' : ''
                              }`}
                              style={{
                                height: inView ? `${Math.max(barHeight, 2)}%` : '2%',
                                transitionDelay: `${groupIndex * 55 + measureIndex * 35}ms`,
                                backgroundColor: barColor,
                                opacity: barOpacity,
                              }}
                            />
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* X-Axis Aspect Labels */}
            <div
              className="mt-3 grid gap-3 px-2"
              style={{
                gridTemplateColumns: `repeat(${groups.length}, minmax(${isMultiSeries ? '104px' : '76px'}, 1fr))`,
              }}
            >
              {groups.map((group, groupIndex) => {
                const color = group.color ?? seriesColor(groupIndex)
                const isGroupHovered = hoveredGroup === groupIndex
                return (
                  <div
                    key={`${group.label}-label-${groupIndex}`}
                    onMouseEnter={() => setHoveredGroup(groupIndex)}
                    onMouseLeave={() => setHoveredGroup(null)}
                    className={`flex flex-col items-center text-center rounded-lg py-1 transition-colors cursor-pointer ${
                      isGroupHovered ? 'bg-sage-50' : ''
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`mb-1.5 h-2 w-2 rounded-full transition-transform duration-200 ${
                        isGroupHovered ? 'scale-125' : ''
                      }`}
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-xs font-bold leading-snug text-forest-900">
                      {group.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Live Interactive Aspect Breakdown Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sage-200/80 bg-sage-50/70 px-4 py-2.5 text-xs">
          {activeGroup ? (
            <>
              <span className="font-bold text-forest-900">
                {activeGroup.label}:
              </span>
              <div className="flex flex-wrap items-center gap-3">
                {getMeasures(activeGroup).map((m) => (
                  <span
                    key={m.label}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold ${
                      m.value > 0
                        ? 'bg-white text-forest-800 border border-sage-200'
                        : 'text-forest-700/55'
                    }`}
                  >
                    <span>{m.value > 0 ? '✓' : '–'}</span>
                    <span>{m.label}</span>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <span className="text-forest-700/80 font-medium">
              Hover any aspect column or click a platform above to inspect parity details.
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
