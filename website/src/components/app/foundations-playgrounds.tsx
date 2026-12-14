"use client"

import { Check, LoaderCircle, Plus, TriangleAlert, X } from "lucide-react"
import { useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const DOT_GRID_STYLE = {
  backgroundImage: "radial-gradient(rgba(0, 0, 0, 0.16) 1px, transparent 1px)",
  backgroundSize: "14px 14px",
}

function PlaygroundFrame({
  stageClassName,
  stageStyle,
  children,
  controls,
}: {
  stageClassName?: string
  stageStyle?: React.CSSProperties
  children: ReactNode
  controls: ReactNode
}) {
  return (
    <div className="not-prose my-8 overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow">
      <div
        className={cn(
          "flex min-h-[210px] items-center justify-center border-b-2 border-border bg-background/60 p-6 sm:p-8",
          stageClassName,
        )}
        style={{ ...DOT_GRID_STYLE, ...stageStyle }}
      >
        {children}
      </div>
      <div className="divide-y-2 divide-border/15 bg-secondary-background">{controls}</div>
    </div>
  )
}

function ControlRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <span className="text-sm font-heading text-foreground">{label}</span>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

function SegmentedToggle<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: T
  onChange: (next: T) => void
  options: { value: T; label: string }[]
  ariaLabel: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="inline-flex rounded-base border-2 border-border bg-background p-0.5"
    >
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-[3px] px-2.5 py-1 text-xs font-heading transition-colors",
              active ? "bg-main text-main-foreground" : "text-foreground/75 hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function DoDont({
  doTitle,
  doCode,
  doNote,
  dontTitle,
  dontCode,
  dontNote,
}: {
  doTitle: string
  doCode: string
  doNote: string
  dontTitle: string
  dontCode: string
  dontNote: string
}) {
  return (
    <div className="not-prose my-6 grid gap-4 md:grid-cols-2">
      <div className="overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow">
        <div className="flex items-center gap-2 border-b-2 border-border bg-emerald-200 px-3.5 py-2 text-xs font-heading text-black">
          <Check className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Do — {doTitle}</span>
        </div>
        <div className="space-y-2.5 p-3.5">
          <pre className="overflow-x-auto rounded-[4px] border border-border/30 bg-black p-2.5 font-mono text-xs text-white">
            <code>{doCode}</code>
          </pre>
          <p className="text-xs leading-relaxed text-foreground/80">{doNote}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-base border-2 border-border bg-secondary-background shadow-shadow">
        <div className="flex items-center gap-2 border-b-2 border-border bg-red-200 px-3.5 py-2 text-xs font-heading text-black">
          <X className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Don&apos;t — {dontTitle}</span>
        </div>
        <div className="space-y-2.5 p-3.5">
          <pre className="overflow-x-auto rounded-[4px] border border-border/30 bg-black p-2.5 font-mono text-xs text-white">
            <code>{dontCode}</code>
          </pre>
          <p className="text-xs leading-relaxed text-foreground/80">{dontNote}</p>
        </div>
      </div>
    </div>
  )
}

type PaletteMode = "monochromatic" | "duotone"

const PALETTE_SWATCHES: Record<
  PaletteMode,
  Record<string, { main: string; bg: string; chart1: string; chart2: string; chart3: string }>
> = {
  monochromatic: {
    green: { main: "#00DC82", bg: "hsl(155, 84%, 93%)", chart1: "#00DC82", chart2: "#FF7A05", chart3: "#0099FF" },
    blue: { main: "hsl(217, 100%, 66%)", bg: "hsl(214, 95%, 93%)", chart1: "#5294FF", chart2: "#FF4D50", chart3: "#FACC00" },
    emerald: { main: "hsl(162, 100%, 42%)", bg: "hsl(156, 84%, 90%)", chart1: "#00D696", chart2: "#7A83FF", chart3: "#FACC00" },
    amber: { main: "hsl(45, 100%, 50%)", bg: "hsl(48, 96%, 89%)", chart1: "#FFBF00", chart2: "#0099FF", chart3: "#FF7A05" },
    orange: { main: "hsl(28, 100%, 51%)", bg: "hsl(33, 100%, 92%)", chart1: "#FF7A05", chart2: "#0099FF", chart3: "#FFBF00" },
    rose: { main: "hsl(353, 100%, 70%)", bg: "hsl(355, 100%, 94%)", chart1: "#FF6678", chart2: "#7A83FF", chart3: "#FACC00" },
    violet: { main: "hsl(258, 100%, 76%)", bg: "hsl(259, 94%, 95%)", chart1: "#A985FF", chart2: "#00D696", chart3: "#FACC00" },
  },
  duotone: {
    green: { main: "#00DC82", bg: "hsl(28, 100%, 80%)", chart1: "#00DC82", chart2: "#FF7A05", chart3: "#0099FF" },
    emerald: { main: "hsl(162, 100%, 42%)", bg: "hsl(236, 100%, 80%)", chart1: "#00D696", chart2: "#7A83FF", chart3: "#FACC00" },
    amber: { main: "hsl(45, 100%, 50%)", bg: "hsl(28, 100%, 80%)", chart1: "#FFBF00", chart2: "#FF7A05", chart3: "#0099FF" },
    orange: { main: "hsl(28, 100%, 51%)", bg: "hsl(204, 100%, 80%)", chart1: "#FF7A05", chart2: "#0099FF", chart3: "#FFBF00" },
    rose: { main: "hsl(353, 100%, 70%)", bg: "hsl(236, 100%, 80%)", chart1: "#FF6678", chart2: "#7A83FF", chart3: "#FACC00" },
    violet: { main: "hsl(258, 100%, 76%)", bg: "hsl(162, 100%, 80%)", chart1: "#A985FF", chart2: "#00D696", chart3: "#FACC00" },
    teal: { main: "hsl(173, 100%, 42%)", bg: "hsl(204, 100%, 80%)", chart1: "#00D6BD", chart2: "#0099FF", chart3: "#7A83FF" },
  },
}

export function ColorPlayground() {
  const [mode, setMode] = useState<PaletteMode>("monochromatic")
  const [paletteName, setPaletteName] = useState("green")
  const modeMap = PALETTE_SWATCHES[mode]
  const resolvedName = modeMap[paletteName] ? paletteName : Object.keys(modeMap)[0]
  const active = modeMap[resolvedName]

  return (
    <PlaygroundFrame
      stageStyle={{ backgroundColor: active.bg }}
      controls={
        <>
          <ControlRow label="mode">
            <SegmentedToggle
              ariaLabel="Palette mode"
              value={mode}
              onChange={(next) => {
                setMode(next)
                if (!PALETTE_SWATCHES[next][paletteName]) {
                  setPaletteName(Object.keys(PALETTE_SWATCHES[next])[0])
                }
              }}
              options={[
                { value: "monochromatic", label: "monochromatic" },
                { value: "duotone", label: "duotone" },
              ]}
            />
          </ControlRow>
          <ControlRow label="palette">
            <select
              aria-label="Palette preset"
              value={resolvedName}
              onChange={(e) => setPaletteName(e.target.value)}
              className="rounded-base border-2 border-border bg-secondary-background px-2.5 py-1 text-xs font-heading text-foreground"
            >
              {Object.keys(modeMap).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </ControlRow>
        </>
      }
    >
      <div className="w-full max-w-md space-y-4">
        <div className="rounded-base border-2 border-border bg-white p-4 text-black shadow-shadow">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-heading">Surface 1 · Card (bg-secondary)</span>
            <span
              className="rounded-base border-2 border-border px-2 py-0.5 text-xs font-heading text-black"
              style={{ backgroundColor: active.main }}
            >
              {resolvedName}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-black/75">
            Canvas uses <code>bg-background</code>. Cards step onto <code>bg-secondary</code> so primary buttons pop.
          </p>
          <div className="mt-3 flex items-center gap-2.5">
            <span
              className="inline-flex rounded-base border-2 border-border px-3 py-1.5 text-xs font-heading text-black shadow-[3px_3px_0_0_#000]"
              style={{ backgroundColor: active.main }}
            >
              Primary (bg-primary)
            </span>
            <span className="inline-flex rounded-base border-2 border-border bg-white px-3 py-1.5 text-xs font-heading text-black">
              Secondary (bg-secondary)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {[
            { label: "bg", color: active.bg },
            { label: "primary", color: active.main },
            { label: "chart-1", color: active.chart1 },
            { label: "chart-2", color: active.chart2 },
            { label: "chart-3", color: active.chart3 },
          ].map((item) => (
            <div
              key={item.label}
              className="overflow-hidden rounded-[4px] border-2 border-border bg-white text-center text-[11px] font-mono text-black"
            >
              <div className="h-5 border-b-2 border-border" style={{ backgroundColor: item.color }} />
              <div className="py-0.5">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </PlaygroundFrame>
  )
}

export function BordersShadowsPlayground() {
  const [variant, setVariant] = useState<"default" | "neutral" | "reverse" | "noShadow">("default")
  const [clearance, setClearance] = useState<"safe" | "clipped">("safe")

  const buttonClasses = {
    default:
      "bg-main text-main-foreground shadow-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none",
    neutral:
      "bg-secondary-background text-foreground shadow-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none",
    reverse:
      "bg-main text-main-foreground shadow-none hover:-translate-x-1 hover:-translate-y-1 hover:shadow-shadow",
    noShadow: "bg-main text-main-foreground shadow-none",
  }[variant]

  return (
    <PlaygroundFrame
      controls={
        <>
          <ControlRow label="variant">
            <SegmentedToggle
              ariaLabel="Shadow variant"
              value={variant}
              onChange={setVariant}
              options={[
                { value: "default", label: "default" },
                { value: "neutral", label: "neutral" },
                { value: "reverse", label: "reverse" },
                { value: "noShadow", label: "noShadow" },
              ]}
            />
          </ControlRow>
          <ControlRow label="scroll padding">
            <SegmentedToggle
              ariaLabel="Container clearance"
              value={clearance}
              onChange={setClearance}
              options={[
                { value: "safe", label: "p-2 (safe 8px)" },
                { value: "clipped", label: "p-0 (clipped)" },
              ]}
            />
          </ControlRow>
        </>
      }
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <div
          className={cn(
            "overflow-hidden rounded-base border border-dashed border-border/50 bg-secondary-background/80",
            clearance === "safe" ? "p-2" : "p-0",
          )}
        >
          <button
            type="button"
            className={cn(
              "rounded-base border-2 border-border px-4 py-2 text-sm font-heading transition-[transform,box-shadow] duration-150",
              buttonClasses,
            )}
          >
            Hover or press ({variant})
          </button>
        </div>
        <span className="font-mono text-xs text-foreground/75">
          {clearance === "safe"
            ? "p-2 reserves 8px inside overflow-hidden so 4px / -4px shadows render intact"
            : "p-0 clips flush 4px / -4px shadows along Scroll and Overlay edges"}
        </span>
      </div>
    </PlaygroundFrame>
  )
}

const TYPO_STYLES = {
  heading: { label: "Heading (32/40)", size: "text-[32px] leading-[40px]" },
  title: { label: "Title (24/32)", size: "text-[24px] leading-[32px]" },
  body: { label: "Body (16/24)", size: "text-[16px] leading-[24px]" },
  ui: { label: "UI Control (14/20)", size: "text-[14px] leading-[20px]" },
  caption: { label: "Caption (12/16)", size: "text-[12px] leading-[16px]" },
} as const

export function TypographyRadiusPlayground() {
  const [textStyle, setTextStyle] = useState<keyof typeof TYPO_STYLES>("body")
  const [weight, setWeight] = useState<"500" | "700">("500")
  const [font, setFont] = useState<"sans" | "mono">("sans")
  const [radius, setRadius] = useState<"0px" | "5px" | "10px" | "16px">("5px")

  return (
    <PlaygroundFrame
      controls={
        <>
          <ControlRow label="style">
            <select
              aria-label="Typography style"
              value={textStyle}
              onChange={(e) => setTextStyle(e.target.value as keyof typeof TYPO_STYLES)}
              className="rounded-base border-2 border-border bg-secondary-background px-2.5 py-1 text-xs font-heading text-foreground"
            >
              {Object.entries(TYPO_STYLES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </ControlRow>
          <ControlRow label="weight">
            <SegmentedToggle
              ariaLabel="Font weight"
              value={weight}
              onChange={setWeight}
              options={[
                { value: "500", label: "base (500)" },
                { value: "700", label: "heading (700)" },
              ]}
            />
          </ControlRow>
          <ControlRow label="font">
            <SegmentedToggle
              ariaLabel="Font family"
              value={font}
              onChange={setFont}
              options={[
                { value: "sans", label: "sans" },
                { value: "mono", label: "mono" },
              ]}
            />
          </ControlRow>
          <ControlRow label="--radius">
            <SegmentedToggle
              ariaLabel="Theme radius"
              value={radius}
              onChange={setRadius}
              options={[
                { value: "0px", label: "0px" },
                { value: "5px", label: "5px (default)" },
                { value: "10px", label: "10px" },
                { value: "16px", label: "16px" },
              ]}
            />
          </ControlRow>
        </>
      }
    >
      <div className="flex w-full max-w-lg flex-col items-center gap-5 text-center">
        <p
          className={cn(
            TYPO_STYLES[textStyle].size,
            font === "mono" ? "font-mono" : "font-sans",
            "text-foreground",
          )}
          style={{ fontWeight: Number(weight) }}
        >
          Build crisp cross-platform NSH interfaces
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div
            className="border-2 border-border bg-secondary-background px-4 py-2 text-xs font-heading shadow-shadow"
            style={{ borderRadius: radius }}
          >
            --radius: {radius}
          </div>
          <div className="flex size-9 items-center justify-center rounded-full border-2 border-border bg-main text-xs font-heading text-main-foreground">
            AB
          </div>
        </div>
      </div>
    </PlaygroundFrame>
  )
}

export function SpacingLayoutPlayground() {
  const [view, setView] = useState<"heights" | "stack">("heights")
  const [gap, setGap] = useState<"4px" | "8px" | "16px">("8px")
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")

  return (
    <PlaygroundFrame
      controls={
        <>
          <ControlRow label="specimen">
            <SegmentedToggle
              ariaLabel="Layout specimen"
              value={view}
              onChange={setView}
              options={[
                { value: "heights", label: "Control heights" },
                { value: "stack", label: "Parent gap & RTL" },
              ]}
            />
          </ControlRow>
          {view === "stack" && (
            <>
              <ControlRow label="parent gap">
                <SegmentedToggle
                  ariaLabel="Parent gap"
                  value={gap}
                  onChange={setGap}
                  options={[
                    { value: "4px", label: "gap-1 (4px)" },
                    { value: "8px", label: "gap-2 (8px)" },
                    { value: "16px", label: "gap-4 (16px)" },
                  ]}
                />
              </ControlRow>
              <ControlRow label="direction">
                <SegmentedToggle
                  ariaLabel="Layout direction"
                  value={dir}
                  onChange={setDir}
                  options={[
                    { value: "ltr", label: "ltr" },
                    { value: "rtl", label: "rtl" },
                  ]}
                />
              </ControlRow>
            </>
          )}
        </>
      }
    >
      {view === "heights" ? (
        <div className="flex flex-wrap items-end justify-center gap-3">
          {[
            { cls: "h-8", px: "32px · xs" },
            { cls: "h-9", px: "36px · sm" },
            { cls: "h-10", px: "40px · default" },
            { cls: "h-11", px: "44px · lg" },
          ].map((row) => (
            <div key={row.cls} className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "flex items-center rounded-base border-2 border-border bg-secondary-background px-3 text-xs font-heading shadow-shadow",
                  row.cls,
                )}
              >
                {row.cls}
              </div>
              <span className="font-mono text-[11px] text-foreground/75">{row.px}</span>
            </div>
          ))}
        </div>
      ) : (
        <div
          dir={dir}
          className="flex w-full max-w-md items-center justify-between rounded-base border-2 border-border bg-secondary-background p-3 shadow-shadow"
          style={{ gap }}
        >
          <div className="rounded-base border-2 border-border bg-main px-3 py-1.5 text-xs font-heading text-main-foreground">
            First ({dir.toUpperCase()})
          </div>
          <div className="rounded-base border-2 border-border bg-background px-3 py-1.5 text-xs font-heading">
            Second
          </div>
          <div className="rounded-base border-2 border-border bg-background px-3 py-1.5 text-xs font-heading">
            Third
          </div>
        </div>
      )}
    </PlaygroundFrame>
  )
}

export function InteractionMotionPlayground() {
  const [paletteIndex, setPaletteIndex] = useState(0)
  const [ringMode, setRingMode] = useState<"offset" | "flush">("offset")
  const fills = ["#00DC82", "hsl(217, 100%, 66%)", "hsl(45, 100%, 50%)"]
  const activeFill = fills[paletteIndex % fills.length]

  return (
    <PlaygroundFrame
      controls={
        <>
          <ControlRow label="theme switch">
            <button
              type="button"
              onClick={() => setPaletteIndex((i) => i + 1)}
              className="rounded-base border-2 border-border bg-main px-3 py-1 text-xs font-heading text-main-foreground shadow-nav transition-transform hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
            >
              Simulate applyPalette()
            </button>
          </ControlRow>
          <ControlRow label="focus ring">
            <SegmentedToggle
              ariaLabel="Focus ring visibility"
              value={ringMode}
              onChange={setRingMode}
              options={[
                { value: "offset", label: "ring-offset-2 (crisp)" },
                { value: "flush", label: "no offset (lost)" },
              ]}
            />
          </ControlRow>
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-center gap-6">
        <div className="flex flex-col items-center gap-2">
          <div
            className={cn(
              "rounded-base border-2 border-border px-4 py-2 text-xs font-heading text-black shadow-shadow transition-[transform,box-shadow] duration-150",
              ringMode === "offset" ? "ring-2 ring-black ring-offset-2 ring-offset-white" : "ring-2 ring-black",
            )}
            style={{ backgroundColor: activeFill }}
          >
            Scoped transition (0ms fill)
          </div>
          <span className="font-mono text-[11px] text-foreground/75">Matches Card instantaneously</span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <div
            className="rounded-base border-2 border-border px-4 py-2 text-xs font-heading text-black opacity-75 shadow-shadow transition-all duration-150"
            style={{ backgroundColor: activeFill }}
          >
            transition-all (150ms lag)
          </div>
          <span className="font-mono text-[11px] text-red-700">Lags behind sibling views</span>
        </div>
      </div>
    </PlaygroundFrame>
  )
}

export function IconsPlayground() {
  const [state, setState] = useState<"default" | "disabled" | "loading">("default")
  const [dotMode, setDotMode] = useState<"dot" | "circle">("dot")

  return (
    <PlaygroundFrame
      controls={
        <>
          <ControlRow label="button state">
            <SegmentedToggle
              ariaLabel="Icon button state"
              value={state}
              onChange={setState}
              options={[
                { value: "default", label: "default" },
                { value: "disabled", label: "disabled" },
                { value: "loading", label: "loading" },
              ]}
            />
          </ControlRow>
          <ControlRow label="radio indicator">
            <SegmentedToggle
              ariaLabel="Radio indicator mode"
              value={dotMode}
              onChange={setDotMode}
              options={[
                { value: "dot", label: "bg-current dot (Do)" },
                { value: "circle", label: "hollow stroke (Don't)" },
              ]}
            />
          </ControlRow>
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-center gap-5">
        <button
          type="button"
          disabled={state === "disabled"}
          className={cn(
            "inline-flex h-10 items-center gap-2 rounded-base border-2 border-border bg-main px-4 text-sm font-heading text-main-foreground shadow-shadow",
            state === "disabled" && "opacity-50",
          )}
        >
          {state === "loading" ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="size-4" aria-hidden="true" />
          )}
          <span>New item</span>
        </button>

        <button
          type="button"
          aria-label="Add item"
          disabled={state === "disabled"}
          className={cn(
            "inline-flex size-10 items-center justify-center rounded-base border-2 border-border bg-secondary-background text-foreground shadow-shadow",
            state === "disabled" && "opacity-50",
          )}
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 rounded-base border-2 border-border bg-secondary-background px-3 py-2 text-xs font-heading">
          <span className="flex size-4 items-center justify-center rounded-full border-2 border-border bg-secondary-background">
            {dotMode === "dot" ? (
              <span className="size-2 rounded-full bg-current" />
            ) : (
              <span className="size-2 rounded-full border border-current" />
            )}
          </span>
          <span>{dotMode === "dot" ? "Solid dot" : "Hollow Circle SVG"}</span>
        </div>
      </div>
    </PlaygroundFrame>
  )
}

export function AccessibilityPlayground() {
  const [pattern, setPattern] = useState<"icon" | "tooltip" | "dialog">("icon")

  const details = {
    icon: {
      rule: "nsh-neobrutalism/icon-button-needs-label",
      good: '<Button size="icon" accessibilityLabel="Create item"><Icon icon={Plus} /></Button>',
      bad: '<Button size="icon"><Icon icon={Plus} /></Button>',
      note: "Icon-only Buttons need `accessibilityLabel` so native and Web screen readers announce an action instead of reading nothing.",
    },
    tooltip: {
      rule: "nsh-neobrutalism/no-nsh-pitfalls",
      good: '<Popover><PopoverTrigger><Button label="Options" /></PopoverTrigger><PopoverContent><Button label="Edit" /></PopoverContent></Popover>',
      bad: '<TooltipContent><Button label="Edit" /></TooltipContent>',
      note: "Tooltips are non-interactive hints. Move buttons, links, and form fields into Popover.",
    },
    dialog: {
      rule: "nsh-neobrutalism/no-nsh-pitfalls",
      good: '<DialogFooter><DialogClose><Button variant="neutral" label="Cancel" /></DialogClose><Button label="Save" onPress={save} /></DialogFooter>',
      bad: '<DialogClose><Button label="Save" onPress={save} /></DialogClose>',
      note: "Do not wrap async/confirm actions inside DialogClose or AlertDialogCancel; keep Cancel separate so validation errors stay visible.",
    },
  }[pattern]

  return (
    <PlaygroundFrame
      controls={
        <ControlRow label="rule check">
          <SegmentedToggle
            ariaLabel="Accessibility rule specimen"
            value={pattern}
            onChange={setPattern}
            options={[
              { value: "icon", label: "Icon Button" },
              { value: "tooltip", label: "Tooltip vs Popover" },
              { value: "dialog", label: "DialogClose" },
            ]}
          />
        </ControlRow>
      }
    >
      <div className="w-full max-w-lg space-y-3">
        <div className="flex items-center gap-2 text-xs font-heading text-foreground">
          <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
          <span>Enforced by <code>{details.rule}</code></span>
        </div>
        <div className="rounded-base border-2 border-border bg-secondary-background p-3 shadow-shadow">
          <div className="text-[11px] font-heading uppercase text-emerald-700">Do</div>
          <pre className="mt-1 overflow-x-auto rounded-[4px] bg-black p-2 font-mono text-[11px] text-white">
            <code>{details.good}</code>
          </pre>
          <div className="mt-2.5 text-[11px] font-heading uppercase text-red-700">Don&apos;t</div>
          <pre className="mt-1 overflow-x-auto rounded-[4px] bg-black p-2 font-mono text-[11px] text-white">
            <code>{details.bad}</code>
          </pre>
          <p className="mt-2.5 text-xs leading-relaxed text-foreground/80">{details.note}</p>
        </div>
      </div>
    </PlaygroundFrame>
  )
}
