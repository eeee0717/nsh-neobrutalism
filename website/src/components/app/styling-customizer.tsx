"use client"

import { Select } from "@base-ui/react/select"
import { Dialog as BaseDialog } from "@base-ui/react/dialog"
import { Check, ChevronDown, X } from "lucide-react"
import { useSyncExternalStore, type ReactNode } from "react"
import { colorModes, colors, createNeobrutalismTheme, getPalette } from "../../../../src/theme-config"
import { appearances, defaultStyling, fonts, headings, offsets, radii, stylingOverrides, textWeights, type StylingSettings } from "../../../../examples/docs/styling/settings"
import { getStyling, isDarkAppearance, setStyling, subscribeStyling } from "@/lib/styling-preferences"
import { DocsTabs, DocsTabsContent, DocsTabsList, DocsTabsTrigger } from "@/components/app/docs-tabs"
import { Pre } from "@/components/app/pre"
import { Button } from "@/components/ui/button"
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader,
  DialogOverlay, DialogPortal, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"

const capitalize = (name: string) => name[0].toUpperCase() + name.slice(1)
const px = (value: number) => `${value} px`

function Options<T extends string | number>({ label, values, value, select, format = String }: {
  label: string
  values: readonly T[]
  value: T
  select: (value: T) => void
  format?: (value: T) => string
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 text-sm font-heading">{label}</legend>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${values.length}, minmax(0, 1fr))` }}>
        {values.map(option => (
          <Button key={option} aria-pressed={option === value} variant="noShadow"
            className={`h-8 min-w-0 px-0 transition-none ${value === option ? "" : "bg-secondary-background text-foreground"}`}
            onClick={() => select(option)}>
            {format(option)}
          </Button>
        ))}
      </div>
    </fieldset>
  )
}

function Picker({ label, options, value, select }: {
  label: string
  options: { value: string; label: string; swatch?: ReactNode }[]
  value: string
  select: (value: string) => void
}) {
  const id = `styling-${label.toLowerCase()}`
  return (
    <div className="grid gap-3 text-left">
      <label htmlFor={id} className="text-sm font-heading">{label}</label>
      <Select.Root items={options} value={value} onValueChange={next => { if (next !== null) select(next) }}>
        <Select.Trigger id={id} className="flex h-10 w-full items-center justify-between gap-2 rounded-base border-2 border-border bg-secondary-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <Select.Value className="truncate" />
          <Select.Icon className="shrink-0" aria-hidden="true"><ChevronDown className="size-4" /></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner sideOffset={4} align="start" alignItemWithTrigger={false} className="z-[60]">
            <Select.Popup className="max-h-[min(24rem,var(--available-height))] min-w-(--anchor-width) overflow-y-auto rounded-base border-2 border-border bg-secondary-background focus:outline-none">
              <Select.List className="min-w-0 p-1">
                {options.map(option => (
                  <Select.Item key={option.value} value={option.value}
                    className="relative flex min-w-0 items-center gap-2 rounded-base border-2 border-transparent px-2 py-1.5 pr-8 text-sm outline-none data-highlighted:border-border data-highlighted:bg-main data-highlighted:text-main-foreground">
                    {option.swatch}
                    <Select.ItemText>{option.label}</Select.ItemText>
                    <Select.ItemIndicator className="absolute right-2"><Check className="size-4" /></Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  )
}

function Customize({ settings }: { settings: StylingSettings }) {
  const update = (next: Partial<StylingSettings>) => setStyling({ ...settings, ...next })
  const dark = isDarkAppearance(settings.appearance)
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Customize</DialogTrigger>
      <DialogPortal>
        <DialogOverlay className="data-open:duration-500 data-closed:duration-300" />
        <BaseDialog.Popup className="fixed inset-y-0 right-0 z-50 flex h-dvh w-3/4 max-w-sm flex-col gap-4 border-2 border-border bg-background outline-none data-open:animate-in data-closed:animate-out data-open:slide-in-from-right data-closed:slide-out-to-right data-open:duration-500 data-closed:duration-300 motion-reduce:animate-none">
          <div className="p-4">
            <DialogTitle className="text-base leading-6 tracking-normal">Customize styling</DialogTitle>
            <DialogDescription className="sr-only">Choose the theme used in the previews.</DialogDescription>
            <DialogClose aria-label="Close" className="absolute right-4 top-4 rounded-base focus-visible:ring-2 focus-visible:ring-ring">
              <X className="size-4" />
            </DialogClose>
          </div>
          <div className="grid min-h-0 flex-1 auto-rows-min gap-4 overflow-y-auto px-4 pb-2">
            <Options label="Appearance" values={appearances} value={settings.appearance}
              select={appearance => update({ appearance })} format={capitalize} />
            <Options label="Color Mode" values={colorModes.map(item => item.value)} value={settings.mode}
              select={mode => update({ mode })} format={value => colorModes.find(item => item.value === value)!.label} />
            <Picker label="Color" value={settings.color} select={color => update({ color })}
              options={colors[settings.mode].map(color => ({
                value: color.name, label: capitalize(color.name),
                swatch: <span aria-hidden="true" className="flex shrink-0 overflow-hidden rounded-base border-2 border-border">
                  <span className="size-4" style={{ backgroundColor: color.main }} />
                  <span className="size-4 border-l-2 border-border" style={{ backgroundColor: dark ? (color.darkBg ?? color.bg) : color.bg }} />
                </span>,
              }))} />
            <Picker label="Font" value={settings.font} select={font => update({ font })}
              options={fonts.map(font => ({ value: font.name, label: font.name }))} />
            <Options label="Border Radius" values={radii} value={settings.radius} select={radius => update({ radius })} format={px} />
            <Options label="Horizontal Box Shadow" values={offsets} value={settings.shadowX} select={shadowX => update({ shadowX })} format={px} />
            <Options label="Vertical Box Shadow" values={offsets} value={settings.shadowY} select={shadowY => update({ shadowY })} format={px} />
            <Options label="Heading Font Weight" values={headings} value={settings.heading} select={heading => update({ heading })} />
            <Options label="Base Font Weight" values={textWeights} value={settings.base} select={base => update({ base })} />
          </div>
          <div className="mt-auto flex flex-col gap-3 p-4">
            <DialogClose render={<Button />}>Save changes</DialogClose>
            <Button variant="neutral" onClick={() => setStyling(defaultStyling)}>Reset</Button>
          </div>
        </BaseDialog.Popup>
      </DialogPortal>
    </Dialog>
  )
}

function Code({ source }: { source: string }) {
  return <Pre wrapperClassName="min-w-0 shadow-none" className="pr-14 text-white" __rawstring__={source}><code>{source}</code></Pre>
}

function CopyTheme({ settings }: { settings: StylingSettings }) {
  const overrides = stylingOverrides(settings)
  const palette = getPalette(settings.mode, settings.color)!
  const command = "nsh add --path ../nsh-neobrutalism"
  const bootstrap = `import { applyPalette } from "nsh-neobrutalism/theme"\n\napplyPalette(${JSON.stringify(settings.color)}, ${JSON.stringify(settings.mode)}, ${JSON.stringify(overrides, null, 2)})`
  const json = JSON.stringify(createNeobrutalismTheme(palette, overrides), null, 2)
  const manual = 'import { setTheme } from "nsh"\nimport theme from "./theme.json"\n\nsetTheme(theme)'
  const styles = `export const headingStyle = { fontWeight: ${settings.heading} }\nexport const textStyle = { fontWeight: ${settings.base} }\nexport const shadowStyle = { boxShadow: "${settings.shadowX}px ${settings.shadowY}px 0 0 #000000" }`
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="neutral" />}>Copy</DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-cols-[minmax(0,1fr)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Install this theme</DialogTitle>
          <DialogDescription>Apply the palette in your NSH app or copy the full theme JSON.</DialogDescription>
        </DialogHeader>
        <DocsTabs defaultValue="cli" className="min-w-0 shadow-none">
          <DocsTabsList aria-label="Theme installation" className="grid grid-cols-2">
            <DocsTabsTrigger value="cli">NSH CLI</DocsTabsTrigger>
            <DocsTabsTrigger value="manual">Manual</DocsTabsTrigger>
          </DocsTabsList>
          <DocsTabsContent value="cli">
            <div className="grid gap-2 pt-4 text-left">
              <p className="text-sm">Add the library from a checkout next to your app.</p>
              <Code source={command} />
              <p className="text-sm">Apply the palette before mounting your app.</p>
              <Code source={bootstrap} />
            </div>
          </DocsTabsContent>
          <DocsTabsContent value="manual">
            <div className="grid gap-2 pt-4 text-left">
              <p className="text-sm">Save the theme as <code>theme.json</code> beside your app entry.</p>
              <Code source={json} />
              <p className="text-sm">Load it before mounting your app.</p>
              <Code source={manual} />
            </div>
          </DocsTabsContent>
        </DocsTabs>
        <div className="grid gap-2 text-left">
          <p className="text-sm">Apply these <code>style</code> props to customize text weights and hard shadows. Register the selected font in your app to use that family.</p>
          <Code source={styles} />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function StylingCustomizer() {
  const settings = useSyncExternalStore(subscribeStyling, getStyling, () => defaultStyling)
  return (
    <div className="flex items-center justify-center gap-4">
      <Customize settings={settings} />
      <CopyTheme settings={settings} />
    </div>
  )
}
