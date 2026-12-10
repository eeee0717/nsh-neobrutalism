import { signal, split, Text, View, type JSX } from "nsh";
import {
  Calendar as BaseCalendar,
  type CalendarEntry,
  type CalendarItemKind,
  type CalendarProps as BaseCalendarProps,
  type CalendarValue,
  type DateMatcher,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { ChevronLeft, ChevronRight } from "nsh-icon-lucide";
import { cn } from "../cn";

export type { CalendarEntry, CalendarItemKind, CalendarValue, DateMatcher };

export interface CalendarProps extends BaseCalendarProps {
  /** Override the default `ChevronLeft` Chrome Icon for the previous month button. */
  previousIcon?: JSX.Element;
  /** Override the default `ChevronRight` Chrome Icon for the next month button. */
  nextIcon?: JSX.Element;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const WEEKDAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const CALENDAR_CONTAINER_CLASSES =
  "border-2 border-border rounded-(--radius) bg-primary p-3 text-primary-foreground shadow-[4px_4px_0_0_var(--border)]";

const CALENDAR_HEADER_CLASSES = "flex flex-row items-center justify-between gap-1 pb-2";
const CALENDAR_SINGLE_BODY_CLASSES = "flex flex-col gap-1";
const CALENDAR_MULTI_BODY_CLASSES = "flex flex-row flex-wrap gap-4";
const CALENDAR_MONTH_CLASSES = "flex flex-col gap-1";
const CALENDAR_ROW_CLASSES = "flex flex-row items-center justify-between gap-1";
const MONTH_GRID_WIDTH = 7 * 32 + 6 * 4;

const CALENDAR_ITEM_CLASSES =
  "group min-w-8 h-8 px-1.5 flex items-center justify-center rounded-(--radius) border-2 border-transparent text-sm font-medium text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 selected:bg-secondary selected:text-foreground selected:border-border selected:font-bold data-today:border-border data-outside:opacity-50 disabled:opacity-40 data-range-middle:bg-secondary/60 data-range-middle:text-foreground data-range-middle:border-transparent data-range-middle:font-medium data-range-start:bg-secondary data-range-start:text-foreground data-range-start:border-border data-range-start:font-bold data-range-end:bg-secondary data-range-end:text-foreground data-range-end:border-border data-range-end:font-bold data-range-preview-middle:bg-secondary/40 data-range-preview-middle:text-foreground data-range-preview-middle:border-transparent data-range-preview-start:bg-secondary/80 data-range-preview-start:text-foreground data-range-preview-end:bg-secondary/80 data-range-preview-end:text-foreground";

const ITEM_TEXT_CLASSES =
  "text-sm font-medium text-primary-foreground group-selected:text-foreground group-selected:font-bold group-data-range-middle:text-foreground group-data-range-middle:font-medium group-data-range-start:text-foreground group-data-range-start:font-bold group-data-range-end:text-foreground group-data-range-end:font-bold group-data-range-preview-start:text-foreground group-data-range-preview-end:text-foreground group-data-range-preview-middle:text-foreground";

/**
 * Neobrutalist date & range calendar wrapping `nsh/base` `Calendar`.
 *
 * Supports single and `[start, end]` range selection, `numberOfMonths`, `firstDayOfWeek`,
 * `disabledMatcher`, `yearRange`, month/year picker views, full keyboard navigation,
 * and `previousIcon` / `nextIcon` Chrome Icon overrides.
 */
export function Calendar(props: CalendarProps) {
  const [own, rest] = split(props, [
    "previousIcon",
    "nextIcon",
    "numberOfMonths",
    "onLayout",
    "class",
    "headerClass",
    "bodyClass",
    "monthClass",
    "rowClass",
    "itemClass",
    "renderItem",
  ]);

  const isMultiMonth = () => (own.numberOfMonths ?? 1) > 1;
  const width = signal(0);
  const idealWidth = () => {
    const months = own.numberOfMonths ?? 1;
    return months * MONTH_GRID_WIDTH + (months - 1) * 16 + 28;
  };
  const compact = () => isMultiMonth() && width() > 0 && width() < idealWidth();

  const defaultRenderItem = (entry: CalendarEntry): JSX.Element => {
    switch (entry.kind) {
      case "previous":
        return (
          <View class="flex items-center justify-center text-primary-foreground">
            {own.previousIcon !== undefined ? (
              own.previousIcon
            ) : (
              <Icon icon={ChevronLeft} size={16} />
            )}
          </View>
        );
      case "next":
        return (
          <View class="flex items-center justify-center text-primary-foreground">
            {own.nextIcon !== undefined ? (
              own.nextIcon
            ) : (
              <Icon icon={ChevronRight} size={16} />
            )}
          </View>
        );
      case "monthToggle": {
        const monthName = MONTH_NAMES[entry.month - 1] ?? String(entry.month);
        return (
          <Text class={cn(ITEM_TEXT_CLASSES, "font-bold")}>
            {isMultiMonth() ? `${monthName} ${entry.year}` : monthName}
          </Text>
        );
      }
      case "yearToggle":
        return <Text class={cn(ITEM_TEXT_CLASSES, "font-bold")}>{String(entry.year)}</Text>;
      case "weekday":
        return (
          <Text class="text-xs font-bold text-primary-foreground opacity-80">
            {WEEKDAY_NAMES[entry.value] ?? ""}
          </Text>
        );
      case "month":
        return (
          <Text class={ITEM_TEXT_CLASSES}>
            {SHORT_MONTH_NAMES[entry.month - 1] ?? String(entry.month)}
          </Text>
        );
      case "year":
      case "day":
        return <Text class={ITEM_TEXT_CLASSES}>{String(entry.value)}</Text>;
    }
  };

  return (
    <BaseCalendar
      {...rest}
      numberOfMonths={own.numberOfMonths}
      onLayout={(event) => {
        width.set(event.bounds.size.width);
        own.onLayout?.(event);
      }}
      class={cn(CALENDAR_CONTAINER_CLASSES, isMultiMonth() && `w-[${idealWidth()}px]`, "max-w-full", own.class)}
      headerClass={cn(CALENDAR_HEADER_CLASSES, isMultiMonth() && "flex-wrap", own.headerClass)}
      bodyClass={cn(
        isMultiMonth() ? CALENDAR_MULTI_BODY_CLASSES : CALENDAR_SINGLE_BODY_CLASSES,
        own.bodyClass,
      )}
      monthClass={cn(
        CALENDAR_MONTH_CLASSES,
        isMultiMonth() && "basis-[248px] shrink min-w-0 max-w-full",
        own.monthClass,
      )}
      rowClass={cn(CALENDAR_ROW_CLASSES, own.rowClass)}
      itemClass={cn(CALENDAR_ITEM_CLASSES, compact() && "min-w-0 px-0", own.itemClass)}
      renderItem={own.renderItem !== undefined ? own.renderItem : defaultRenderItem}
    />
  );
}
