import {
  context,
  signal,
  split,
  Text,
  token,
  View,
  type JSX,
  type ViewProps,
} from "nsh";
import { Plot, type ColorScale, type PlotProps } from "nsh/base/plot";
import { cn } from "../cn";
import { mergeStyleProps } from "../internal/style";

const CHART_TOKEN_NAMES = [
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
] as const;

/** Optional field-mapping keys shared across chart tooltip and legend resolution. */
export interface ChartFieldKeys<T = any> {
  /** Property name on the row used for the header label. */
  labelKey?: Extract<keyof T, string> | string;
  /** Property name on the row (or fallback config key) identifying the series key. */
  nameKey?: Extract<keyof T, string> | string;
  /** Property name on the row identifying the numeric value (useful alongside `nameKey`). */
  valueKey?: Extract<keyof T, string> | string;
}

/** Configuration for a single chart series in `ChartConfig`. */
export interface ChartConfigItem {
  /** Human-readable display label for legend and tooltip entries. */
  label?: string;
  /** Explicit CSS color override; defaults to reactive `token("chart-1")`–`token("chart-5")`. */
  color?: string;
  /** Optional Content Icon rendered in place of a color swatch in legend/tooltip. */
  icon?: JSX.Element;
}

/** Map of chart series keys to their labels, optional colors, and optional icons. */
export type ChartConfig = Record<string, ChartConfigItem>;

/** Visual swatch style for series indicators inside `ChartTooltipContent`. */
export type ChartTooltipIndicator = "dot" | "line" | "dashed";

export interface ChartContainerProps extends ViewProps {
  /** Series configuration mapping keys to labels, optional colors, and optional icons. */
  config: ChartConfig;
}

export interface ChartPlotProps<T = any> extends PlotProps<T> {}

export interface ChartTooltipContentProps<T = any>
  extends ViewProps,
    ChartFieldKeys<T> {
  /** Optional `ChartConfig` override; defaults to the enclosing `ChartContainer` config. */
  config?: ChartConfig;
  /** Explicit data row override; bypasses context `hoveredIndex` lookup when provided. */
  row?: T | null;
  /** Explicit tooltip header label override. */
  label?: string;
  /** Hides the header label row when `true`. */
  hideLabel?: boolean;
  /** Hides the color/icon series indicator when `true`. */
  hideIndicator?: boolean;
  /** Indicator shape (`"dot"`, `"line"`, or `"dashed"`). Defaults to `"dot"`. */
  indicator?: ChartTooltipIndicator;
  /** Optional custom item formatter returning text or JSX. */
  formatter?: (
    value: unknown,
    name: string,
    item: { key: string; label: string; color: string; value: unknown },
    index: number,
    row: T,
  ) => JSX.Element | string | number | null | undefined;
  /** Optional custom header label formatter returning text or JSX. */
  labelFormatter?: (
    value: unknown,
    row: T,
    index: number | null,
  ) => JSX.Element | string | number | null | undefined;
}

export interface ChartLegendProps extends ViewProps {
  /** Optional legend content element when not passed via `children`. */
  content?: JSX.Element;
}

export interface ChartLegendContentProps extends ViewProps {
  /** Optional `ChartConfig` override; defaults to the enclosing `ChartContainer` config. */
  config?: ChartConfig;
  /** Hides series color swatches and icons when `true`. */
  hideIcon?: boolean;
  /** Optional property override when mapping custom config labels. */
  nameKey?: string;
  /** Optional ordered subset of `ChartConfig` keys to render. */
  keys?: string[];
}

interface ChartPlotContextValue<T = any> {
  data: () => T[];
  hoveredIndex: () => number | null;
}

const ChartConfigContext = context<() => ChartConfig>(() => ({}));

const ChartPlotContext = context<ChartPlotContextValue>({
  data: () => [],
  hoveredIndex: () => null,
});

function resolveSeriesColor(
  config: ChartConfig,
  key: string,
  fallbackIndex: number,
): string {
  const configured = config[key]?.color;
  if (configured !== undefined && configured !== "") {
    return configured;
  }
  const keys = Object.keys(config);
  const idx = keys.indexOf(key);
  const slot = idx >= 0 ? idx : fallbackIndex;
  return token(CHART_TOKEN_NAMES[slot % CHART_TOKEN_NAMES.length]);
}

function formatTooltipValue(value: unknown): string {
  if (typeof value === "number") {
    return value.toLocaleString();
  }
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

interface ResolvedTooltipItem {
  key: string;
  label: string;
  value: unknown;
  color: string;
  icon?: JSX.Element;
}

function resolveTooltipItems<T>(
  row: T,
  config: ChartConfig,
  activeIndex: number | null,
  options: ChartFieldKeys,
): { items: ResolvedTooltipItem[]; isCategoryRow: boolean; matchedNameKey?: string } {
  if (!isRecord(row)) {
    return { items: [], isCategoryRow: false };
  }

  const configKeys = Object.keys(config);
  const excludedKeys = new Set(
    [options.labelKey, options.nameKey].filter(
      (k): k is string => typeof k === "string" && k.length > 0,
    ),
  );

  const directKeys = configKeys.filter(
    (key) =>
      !excludedKeys.has(key) &&
      Object.prototype.hasOwnProperty.call(row, key) &&
      row[key] !== undefined &&
      row[key] !== null,
  );

  if (directKeys.length > 0) {
    return {
      isCategoryRow: false,
      items: directKeys.map((key, index) => ({
        key,
        label: config[key]?.label ?? key,
        value: row[key],
        color: resolveSeriesColor(config, key, index),
        icon: config[key]?.icon,
      })),
    };
  }

  // Category-per-row shape (e.g. Pie chart `{ browser: "chrome", visitors: 275 }`)
  const rowKeys = Object.keys(row);
  let matchedNameKey = options.nameKey;
  let seriesKey =
    matchedNameKey && row[matchedNameKey] !== undefined
      ? String(row[matchedNameKey])
      : "";

  if (!seriesKey) {
    for (const key of rowKeys) {
      if (key === options.labelKey || key === options.valueKey) continue;
      const val = row[key];
      if (typeof val === "string" && Object.prototype.hasOwnProperty.call(config, val)) {
        matchedNameKey = key;
        seriesKey = val;
        break;
      }
    }
  }

  if (seriesKey) {
    let val: unknown;
    if (options.valueKey && Object.prototype.hasOwnProperty.call(row, options.valueKey)) {
      val = row[options.valueKey];
    } else {
      const numericKey = rowKeys.find(
        (key) =>
          key !== options.labelKey &&
          key !== matchedNameKey &&
          typeof row[key] === "number",
      );
      if (numericKey) {
        val = row[numericKey];
      }
    }
    const cfgItem = config[seriesKey];
    return {
      isCategoryRow: true,
      matchedNameKey,
      items: [
        {
          key: seriesKey,
          label: cfgItem?.label ?? seriesKey,
          value: val,
          color: resolveSeriesColor(config, seriesKey, activeIndex ?? 0),
          icon: cfgItem?.icon,
        },
      ],
    };
  }

  // Fallback when config is empty: inspect numeric fields on the row
  const numericKeys = rowKeys.filter(
    (key) => !excludedKeys.has(key) && typeof row[key] === "number",
  );
  return {
    isCategoryRow: false,
    items: numericKeys.map((key, index) => ({
      key,
      label: key,
      value: row[key],
      color: token(CHART_TOKEN_NAMES[index % CHART_TOKEN_NAMES.length]),
    })),
  };
}

function resolveRawTooltipLabel<T>(
  row: T,
  config: ChartConfig,
  options: ChartFieldKeys & {
    label?: string;
    isCategoryRow: boolean;
    matchedNameKey?: string;
  },
): unknown {
  if (options.label !== undefined) {
    return options.label;
  }
  if (!isRecord(row)) {
    return undefined;
  }
  if (options.labelKey !== undefined) {
    return row[options.labelKey];
  }
  if (options.isCategoryRow) {
    return undefined;
  }

  const rowKeys = Object.keys(row);
  const firstStringKey = rowKeys.find(
    (key) =>
      !Object.prototype.hasOwnProperty.call(config, key) &&
      key !== options.nameKey &&
      key !== options.valueKey &&
      key !== options.matchedNameKey &&
      typeof row[key] === "string",
  );
  if (firstStringKey) {
    return row[firstStringKey];
  }

  for (const fallbackKey of ["label", "name", "x"]) {
    if (
      Object.prototype.hasOwnProperty.call(row, fallbackKey) &&
      !Object.prototype.hasOwnProperty.call(config, fallbackKey) &&
      fallbackKey !== options.nameKey &&
      fallbackKey !== options.valueKey
    ) {
      return row[fallbackKey];
    }
  }
  return undefined;
}

function renderTooltipIndicator(
  indicator: ChartTooltipIndicator,
  color: string,
  icon?: JSX.Element,
  testID?: string,
): JSX.Element {
  if (icon !== undefined) {
    return icon;
  }
  if (indicator === "line") {
    return (
      <View
        testID={testID}
        class="w-1 h-3 shrink-0 rounded-full border border-border"
        style={{ backgroundColor: color }}
      />
    );
  }
  if (indicator === "dashed") {
    return (
      <View
        testID={testID}
        class="w-1 h-3 shrink-0 border border-dashed"
        style={{ borderColor: color }}
      />
    );
  }
  return (
    <View
      testID={testID}
      class="size-2.5 shrink-0 rounded-(--radius) border border-border"
      style={{ backgroundColor: color }}
    />
  );
}

/**
 * Neobrutalist card container providing `ChartConfig` context to `ChartPlot`,
 * `ChartTooltipContent`, and `ChartLegend`.
 */
export function ChartContainer(props: ChartContainerProps) {
  const [own, rest] = split(props, ["config", "class", "children"]);

  return (
    <ChartConfigContext.Provider value={() => own.config ?? {}}>
      <View
        {...rest}
        class={cn(
          "flex flex-col gap-3 rounded-(--radius) border-2 border-border bg-secondary text-foreground p-4 shadow-[4px_4px_0_0_var(--border)]",
          own.class,
        )}
      >
        {own.children}
      </View>
    </ChartConfigContext.Provider>
  );
}

/**
 * Themed wrapper around `nsh/base/plot` `Plot<T>`.
 *
 * Manages active `hoveredIndex` and `data` in context while chaining caller
 * `onHoverChange`, injects reactive `token("chart-1")`–`token("chart-5")` defaults
 * into `colorScale`, and applies Neobrutalism cross-line, dot, focus-ring, and
 * `tooltipOffset` defaults. Marks (`Bar`, `Line`, `Area`, `Pie`, `Grid`, `PlotAxis`,
 * etc.) are composed directly from `nsh/base/plot`.
 */
export function ChartPlot<T = any>(props: ChartPlotProps<T>) {
  const [own, rest] = split(props, [
    "data",
    "colorScale",
    "crossLineClass",
    "dotClass",
    "tooltipOffset",
    "onHoverChange",
    "style",
    "class",
    "children",
  ]);
  const config = ChartConfigContext();
  const hoveredIndex = signal<number | null>(null);

  const resolvedColorScale = (): ColorScale | null => {
    if (own.colorScale !== undefined) {
      return own.colorScale;
    }
    const cfg = config();
    const keys = Object.keys(cfg);
    if (keys.length === 0) {
      return {
        type: "ordinal",
        range: CHART_TOKEN_NAMES.map((name) => token(name)),
      };
    }
    return {
      type: "ordinal",
      domain: keys,
      range: keys.map((key, index) => resolveSeriesColor(cfg, key, index)),
    };
  };

  const handleHoverChange = (event: { index: number | null }) => {
    hoveredIndex.set(event.index);
    own.onHoverChange?.(event);
  };

  return (
    <ChartPlotContext.Provider
      value={{
        data: () => own.data,
        hoveredIndex: () => hoveredIndex(),
      }}
    >
      <Plot<T>
        {...rest}
        data={own.data}
        colorScale={resolvedColorScale()}
        crossLineClass={own.crossLineClass ?? "w-0.5 bg-border"}
        dotClass={
          own.dotClass ??
          "size-3 rounded-full border-2 border-border bg-background"
        }
        tooltipOffset={own.tooltipOffset ?? 8}
        onHoverChange={handleHoverChange}
        style={mergeStyleProps({ direction: "ltr" }, own.style)}
        class={cn(
          "w-full rounded-(--radius) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          own.class,
        )}
      >
        {own.children}
      </Plot>
    </ChartPlotContext.Provider>
  );
}

/**
 * Context-aware Neobrutalism tooltip card for `ChartPlot`.
 *
 * Reads `hoveredIndex`, `data`, and `ChartConfig` from context (with optional
 * `row`, `label`, `labelKey`, `nameKey`, `valueKey`, `formatter`, and
 * `labelFormatter` overrides). Wraps its bordered + `4px` hard-shadow card inside
 * an outer `p-1` clearance box so `2px` borders and `4px` shadows remain unclipped
 * across edge rows inside `Plot`'s tooltip host.
 */
export function ChartTooltipContent<T = any>(
  props: ChartTooltipContentProps<T>,
): JSX.Element {
  const [own, rest] = split(props, [
    "config",
    "row",
    "label",
    "labelKey",
    "nameKey",
    "valueKey",
    "hideLabel",
    "hideIndicator",
    "indicator",
    "formatter",
    "labelFormatter",
    "testID",
    "class",
  ]);
  const config = ChartConfigContext();
  const plotCtx = ChartPlotContext();

  const activeRow = (): T | null | undefined => {
    if (own.row !== undefined) {
      return own.row;
    }
    const idx = plotCtx.hoveredIndex();
    const rows = plotCtx.data();
    if (idx === null || idx < 0 || idx >= rows.length) {
      return undefined;
    }
    return rows[idx];
  };

  return () => {
    const row = activeRow();
    if (row == null) {
      return null;
    }

    const cfg = own.config ?? config();
    const idx = own.row !== undefined ? null : plotCtx.hoveredIndex();
    const { items, isCategoryRow, matchedNameKey } = resolveTooltipItems(
      row,
      cfg,
      idx,
      {
        labelKey: own.labelKey,
        nameKey: own.nameKey,
        valueKey: own.valueKey,
      },
    );

    const rawLabel = own.hideLabel
      ? undefined
      : resolveRawTooltipLabel(row, cfg, {
          label: own.label,
          labelKey: own.labelKey,
          nameKey: own.nameKey,
          valueKey: own.valueKey,
          isCategoryRow,
          matchedNameKey,
        });

    const formattedLabel = own.hideLabel
      ? null
      : own.labelFormatter
        ? own.labelFormatter(rawLabel, row, idx)
        : rawLabel !== undefined && rawLabel !== null && rawLabel !== ""
          ? String(rawLabel)
          : null;

    const indicator = own.indicator ?? "dot";

    return (
      <View
        testID={own.testID ? `${own.testID}-clearance` : undefined}
        class="p-1"
      >
        <View
          {...rest}
          testID={own.testID}
          class={cn(
            "min-w-32 gap-1.5 rounded-(--radius) border-2 border-border bg-background px-3 py-2 text-xs text-foreground shadow-[4px_4px_0_0_var(--border)]",
            own.class,
          )}
        >
          {formattedLabel !== null && formattedLabel !== undefined ? (
            typeof formattedLabel === "string" || typeof formattedLabel === "number" ? (
              <Text class="text-xs font-bold text-foreground">
                {String(formattedLabel)}
              </Text>
            ) : (
              formattedLabel
            )
          ) : null}

          <View class="gap-1">
            {items.map((item, itemIndex) => {
              if (own.formatter) {
                const custom = own.formatter(
                  item.value,
                  item.label,
                  {
                    key: item.key,
                    label: item.label,
                    color: item.color,
                    value: item.value,
                  },
                  itemIndex,
                  row,
                );
                if (custom === null || custom === undefined) {
                  return null;
                }
                if (typeof custom === "string" || typeof custom === "number") {
                  return (
                    <View class="flex flex-row items-center gap-2">
                      {!own.hideIndicator
                        ? renderTooltipIndicator(
                            indicator,
                            item.color,
                            item.icon,
                            own.testID ? `${own.testID}-swatch-${item.key}` : undefined,
                          )
                        : null}
                      <Text class="text-xs font-bold text-foreground">
                        {String(custom)}
                      </Text>
                    </View>
                  );
                }
                return custom;
              }

              return (
                <View class="flex flex-row items-center justify-between gap-4">
                  <View class="flex flex-row items-center gap-2">
                    {!own.hideIndicator
                      ? renderTooltipIndicator(
                          indicator,
                          item.color,
                          item.icon,
                          own.testID ? `${own.testID}-swatch-${item.key}` : undefined,
                        )
                      : null}
                    <Text class="text-xs font-medium text-foreground">
                      {item.label}
                    </Text>
                  </View>
                  <Text class="text-xs font-bold text-foreground tabular-nums">
                    {formatTooltipValue(item.value)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    );
  };
}

/** Responsive legend wrapper for `ChartContainer`. */
export function ChartLegend(props: ChartLegendProps) {
  const [own, rest] = split(props, ["content", "class", "children"]);

  return (
    <View
      {...rest}
      class={cn(
        "flex flex-row flex-wrap items-center justify-center gap-4 pt-1",
        own.class,
      )}
    >
      {own.children ?? own.content ?? <ChartLegendContent />}
    </View>
  );
}

/**
 * Renders a reactive flex-wrap row of `ChartConfig` series swatches (or custom
 * `config[key].icon`) paired with bold series labels.
 */
export function ChartLegendContent(props: ChartLegendContentProps) {
  const [own, rest] = split(props, [
    "config",
    "hideIcon",
    "nameKey",
    "keys",
    "testID",
    "class",
  ]);
  const config = ChartConfigContext();

  return (
    <View
      {...rest}
      testID={own.testID}
      class={cn(
        "flex flex-row flex-wrap items-center justify-center gap-4",
        own.class,
      )}
    >
      {() => {
        const cfg = own.config ?? config();
        const keys = own.keys ?? Object.keys(cfg);
        const nameKey = own.nameKey;
        return keys.map((key, index) => {
          const resolvedKey =
            nameKey &&
            !Object.prototype.hasOwnProperty.call(cfg, key) &&
            Object.prototype.hasOwnProperty.call(cfg, nameKey)
              ? nameKey
              : key;
          const item = cfg[resolvedKey];
          const rawCustom =
            nameKey && isRecord(item) ? item[nameKey] : undefined;
          const customLabel =
            typeof rawCustom === "string" ? rawCustom : undefined;
          const label = customLabel ?? item?.label ?? resolvedKey;
          const color = () => resolveSeriesColor(cfg, resolvedKey, index);

          return (
            <View
              testID={own.testID ? `${own.testID}-item-${key}` : undefined}
              class="flex flex-row items-center gap-1.5"
            >
              {!own.hideIcon
                ? item?.icon ?? (
                    <View
                      testID={own.testID ? `${own.testID}-swatch-${key}` : undefined}
                      class="size-3 shrink-0 rounded-(--radius) border-2 border-border"
                      style={{ backgroundColor: color() }}
                    />
                  )
                : null}
              <Text class="text-xs font-bold text-foreground">{label}</Text>
            </View>
          );
        });
      }}
    </View>
  );
}
