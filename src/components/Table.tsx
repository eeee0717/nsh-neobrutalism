import { context, Scroll, split, type StyleProp, type ViewStyle } from "nsh";
import {
  Table as BaseTable,
  TableBody as BaseTableBody,
  TableCaption as BaseTableCaption,
  TableCell as BaseTableCell,
  TableFooter as BaseTableFooter,
  TableHead as BaseTableHead,
  TableHeader as BaseTableHeader,
  TableRow as BaseTableRow,
  type TableBodyProps as BaseTableBodyProps,
  type TableCaptionProps as BaseTableCaptionProps,
  type TableCellProps as BaseTableCellProps,
  type TableFooterProps as BaseTableFooterProps,
  type TableHeaderProps as BaseTableHeaderProps,
  type TableHeadProps as BaseTableHeadProps,
  type TableProps as BaseTableProps,
  type TableRowProps as BaseTableRowProps,
} from "nsh/base";
import { cn } from "../cn";
import { wrapPrimitiveTextChildren } from "../internal/children";

export interface TableProps extends BaseTableProps {
  /** Additional Tailwind classes forwarded to the outer horizontal `Scroll` container. */
  containerClass?: string;
  /** Inline style forwarded to the outer horizontal `Scroll` container. */
  containerStyle?: StyleProp<ViewStyle>;
  /** Optional `testID` forwarded to the outer horizontal `Scroll` container. */
  containerTestID?: string;
}

export interface TableHeaderProps extends BaseTableHeaderProps {}
export interface TableBodyProps extends BaseTableBodyProps {}
export interface TableFooterProps extends BaseTableFooterProps {}

/**
 * Column header cell inside a `TableHeader` row.
 *
 * Note: `nsh/base` `TableRow` lays cells out via Flexbox rather than HTML `<table>`
 * grid auto-sizing; align columns across header, body, and footer by giving matching
 * `flex-1` or explicit fixed-width (`w-28 flex-none`) classes to `TableHead` and `TableCell`.
 */
export interface TableHeadProps extends BaseTableHeadProps {}

export interface TableRowProps extends BaseTableRowProps {}

/**
 * Data cell inside a `TableRow`.
 *
 * Note: `nsh/base` `TableRow` lays cells out via Flexbox rather than HTML `<table>`
 * grid auto-sizing; align columns across header, body, and footer by giving matching
 * `flex-1` or explicit fixed-width (`w-28 flex-none`) classes to `TableHead` and `TableCell`.
 */
export interface TableCellProps extends BaseTableCellProps {}

export interface TableCaptionProps extends BaseTableCaptionProps {}

type TableSection = "header" | "body" | "footer";

const TableSectionContext = context<TableSection>("body");

/**
 * Neobrutalist structured table wrapping `nsh/base` `Table` inside a horizontal `Scroll`
 * container with `>= 4px` shadow clearance (`p-1.5`), `2px` borders, and `4px` hard shadow.
 *
 * Note: Because `nsh/base` `TableRow` uses Flexbox row layout, columns align via matching
 * `flex-1` or fixed `w-* flex-none` classes on `TableHead` and `TableCell`.
 */
export function Table(props: TableProps) {
  const [own, rest] = split(props, [
    "containerClass",
    "containerStyle",
    "containerTestID",
    "class",
    "children",
  ]);

  return (
    <Scroll
      horizontal
      testID={own.containerTestID}
      style={own.containerStyle}
      class={cn("w-full", own.containerClass)}
      contentClass="p-2 min-w-full"
    >
      <BaseTable
        {...rest}
        class={cn(
          "min-w-full overflow-hidden rounded-(--radius) border-2 border-border bg-secondary text-foreground shadow-[4px_4px_0_0_var(--border)]",
          own.class,
        )}
      >
        {own.children}
      </BaseTable>
    </Scroll>
  );
}

/** Primary-tinted header section for `Table`. */
export function TableHeader(props: TableHeaderProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <TableSectionContext.Provider value="header">
      <BaseTableHeader
        {...rest}
        class={cn(
          "border-b-2 border-border bg-primary text-primary-foreground",
          own.class,
        )}
      >
        {own.children}
      </BaseTableHeader>
    </TableSectionContext.Provider>
  );
}

/** Body section holding `TableRow` data entries. */
export function TableBody(props: TableBodyProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <TableSectionContext.Provider value="body">
      <BaseTableBody {...rest} class={cn("bg-secondary", own.class)}>
        {own.children}
      </BaseTableBody>
    </TableSectionContext.Provider>
  );
}

/** Primary-tinted summary footer section for `Table` separated by a `2px` top border. */
export function TableFooter(props: TableFooterProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <TableSectionContext.Provider value="footer">
      <BaseTableFooter
        {...rest}
        class={cn(
          "border-t-2 border-border bg-primary text-primary-foreground",
          own.class,
        )}
      >
        {own.children}
      </BaseTableFooter>
    </TableSectionContext.Provider>
  );
}

/**
 * Horizontal Flexbox row inside `TableHeader`, `TableBody`, or `TableFooter`.
 * Body rows include `2px` bottom dividers (`last:border-b-0`), hover tinting, and selected row highlighting.
 */
export function TableRow(props: TableRowProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const section = TableSectionContext();

  return (
    <BaseTableRow
      {...rest}
      class={cn(
        "flex flex-row items-center",
        section === "body" &&
          "border-b-2 border-border last:border-b-0 bg-secondary text-foreground hover:bg-background selected:bg-primary selected:text-primary-foreground",
        own.class,
      )}
    >
      {own.children}
    </BaseTableRow>
  );
}

/** Column header cell inside `TableHeader` over `nsh/base` `TableHead`. */
export function TableHead(props: TableHeadProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <BaseTableHead
      {...rest}
      class={cn("flex-1 min-w-0 px-4 py-3 flex flex-row items-center", own.class)}
    >
      {wrapPrimitiveTextChildren(own.children, "text-sm font-bold text-primary-foreground")}
    </BaseTableHead>
  );
}

/** Data cell inside `TableRow` over `nsh/base` `TableCell`. */
export function TableCell(props: TableCellProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const section = TableSectionContext();

  return (
    <BaseTableCell
      {...rest}
      class={cn("flex-1 min-w-0 px-4 py-3 flex flex-row items-center", own.class)}
    >
      {wrapPrimitiveTextChildren(
        own.children,
        section === "footer"
          ? "text-sm font-bold text-primary-foreground"
          : "text-sm font-medium text-foreground",
      )}
    </BaseTableCell>
  );
}

/** Caption strip inside `Table` over `nsh/base` `TableCaption`. */
export function TableCaption(props: TableCaptionProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <BaseTableCaption
      {...rest}
      class={cn(
        "border-t-2 border-border bg-secondary px-4 py-2.5 flex items-center justify-center",
        own.class,
      )}
    >
      {wrapPrimitiveTextChildren(
        own.children,
        "text-xs font-medium text-foreground opacity-80 text-center",
      )}
    </BaseTableCaption>
  );
}
