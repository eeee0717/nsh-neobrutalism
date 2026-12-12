import {
  computed,
  signal,
  split,
  Text,
  View,
  type JSX,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "nsh";
import {
  DataTable as BaseDataTable,
  type DataTableAlign,
  type DataTableCell,
  type DataTableCellClass,
  type DataTableCellPosition,
  type DataTableCellRange,
  type DataTableClasses,
  type DataTableColumn,
  type DataTableColumnGroup,
  type DataTableColumnMove,
  type DataTableColumnPress,
  type DataTableContextMenu,
  type DataTableDump,
  type DataTableHeaderCell,
  type DataTablePress,
  type DataTableProps as BaseDataTableProps,
  type DataTableRange,
  type DataTableRef,
  type DataTableSelection,
  type DataTableSort,
  type DataTableSortDirection,
  type DataTableStyles,
  type DataTableTarget,
} from "nsh/base";
import { Icon } from "nsh-icon";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from "nsh-icon-lucide";
import { cn } from "../cn";
import {
  clampPage,
  dedupeKeys,
  defaultCompareValues,
  normalizePageSize,
  readRowField,
  resolveRowKeyWith,
} from "../internal/datatable-logic";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  type DropdownMenuProps,
} from "./DropdownMenu";
import { Input, type InputProps } from "./Input";

export type {
  DataTableAlign,
  DataTableCell,
  DataTableCellClass,
  DataTableCellPosition,
  DataTableCellRange,
  DataTableClasses,
  DataTableColumn,
  DataTableColumnGroup,
  DataTableColumnMove,
  DataTableColumnPress,
  DataTableContextMenu,
  DataTableDump,
  DataTableHeaderCell,
  DataTablePress,
  DataTableRange,
  DataTableRef,
  DataTableSelection,
  DataTableSort,
  DataTableSortDirection,
  DataTableStyles,
  DataTableTarget,
};

const SELECT_COLUMN_KEY = "__select__";

export interface DataTableProps<T = any> extends BaseDataTableProps<T> {
  /** Activates the leading multi-row checkbox selection column (`selectable: false`). */
  selectableRows?: boolean;
  /** Controlled array of selected row keys (also activates the checkbox selection column). */
  selectedRowKeys?: readonly string[];
  /** Callback fired with the updated array of selected row keys when selection checkboxes toggle. */
  onSelectedRowKeysChange?: (keys: string[]) => void;
  /** Extracts a stable key per row for multi-row checkbox selection (defaults to `row.id` else `String(index)`). */
  getRowKey?: (row: T, index: number) => string;
}

const DEFAULT_DATA_TABLE_CLASSES: DataTableClasses = {
  root: "border-2 border-border rounded-(--radius) bg-secondary text-foreground shadow-[4px_4px_0_0_var(--border)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
  header: "bg-primary text-primary-foreground font-bold border-b-2 border-border",
  groupCell: "bg-primary text-primary-foreground font-bold border-b-2 border-border",
  headerCell: "bg-primary text-primary-foreground font-bold border-b-2 border-border",
  headerCellSorted: "bg-primary text-primary-foreground",
  headerCellSelected: "bg-primary text-primary-foreground",
  sortIndicator: "text-primary-foreground",
  sortAscending: "text-primary-foreground/60 selected:text-primary-foreground",
  sortDescending: "text-primary-foreground/60 selected:text-primary-foreground",
  resizeHandle: "bg-border/60",
  moveIndicator: "bg-border",
  row: "border-b border-border bg-secondary text-foreground",
  rowOdd: "bg-secondary text-foreground",
  rowHover: "bg-background text-foreground",
  rowSelected: "bg-primary text-primary-foreground",
  cell: "text-sm",
  cellSelected: "bg-primary/20 text-foreground",
  empty: "p-6 items-center justify-center text-sm text-foreground",
};

function mergeDataTableClasses(
  defaults: DataTableClasses,
  callerClasses?: DataTableClasses,
  callerRootClass?: string,
): DataTableClasses {
  const merged: Record<string, string | null | undefined> = { ...defaults };
  if (callerClasses) {
    for (const [key, value] of Object.entries(callerClasses)) {
      if (value !== undefined) {
        const base = merged[key];
        merged[key] = value === null ? null : base ? cn(base, value) : value;
      }
    }
  }
  if (callerRootClass) {
    merged.root = merged.root ? cn(merged.root, callerRootClass) : callerRootClass;
  }
  return merged as DataTableClasses;
}

/**
 * Layer 1 Neobrutalist `DataTable` thinly wrapping `nsh/base` `DataTable`.
 *
 * Preserves native virtualization (`rowCount`, `dataStart`, `onLoadMore`), controlled
 * sorting, custom cell/header renderers, `DataTableRef` imperative methods, and adds an
 * optional non-colliding multi-row checkbox selection column (`selectable: false`).
 */
export function DataTable<T = any>(props: DataTableProps<T>) {
  const [own, rest] = split(props, [
    "columns",
    "data",
    "dataStart",
    "classes",
    "class",
    "renderCell",
    "renderHeaderCell",
    "selectableRows",
    "selectedRowKeys",
    "onSelectedRowKeysChange",
    "getRowKey",
  ]);

  const internalSelectedKeys = signal<string[]>([]);
  const hasSelectionColumn = () =>
    Boolean(own.selectableRows) ||
    own.selectedRowKeys !== undefined ||
    own.onSelectedRowKeysChange !== undefined;

  const activeSelectedKeys = (): readonly string[] =>
    own.selectedRowKeys !== undefined ? own.selectedRowKeys : internalSelectedKeys();

  const selectedKeySet = computed(() => new Set(activeSelectedKeys()));

  const updateSelectedKeys = (next: string[]) => {
    const unique = dedupeKeys(next);
    if (own.selectedRowKeys === undefined) {
      internalSelectedKeys.set(unique);
    }
    own.onSelectedRowKeysChange?.(unique);
  };

  const resolveRowKey = (row: T, index: number): string =>
    resolveRowKeyWith(row, index, own.getRowKey);

  const effectiveColumns = (): DataTableColumn[] => {
    const baseCols = own.columns ?? [];
    if (!hasSelectionColumn()) {
      return baseCols;
    }
    const selectCol: DataTableColumn = {
      key: SELECT_COLUMN_KEY,
      title: "",
      width: 44,
      selectable: false,
      sortable: false,
      resizable: false,
      movable: false,
      align: "center",
    };
    return [selectCol, ...baseCols];
  };

  const mergedClasses = () =>
    mergeDataTableClasses(DEFAULT_DATA_TABLE_CLASSES, own.classes, own.class);

  const renderHeaderCellProp = ():
    | ((value: DataTableHeaderCell) => JSX.Element)
    | undefined => {
    if (!hasSelectionColumn()) {
      return own.renderHeaderCell;
    }
    return (headerCell: DataTableHeaderCell) => {
      if (headerCell.key === SELECT_COLUMN_KEY) {
        const selectionSummary = () => {
          const rows = own.data ?? [];
          const start = own.dataStart ?? 0;
          const currentKeys = rows.map((row, idx) => resolveRowKey(row, start + idx));
          const selectedSet = selectedKeySet();
          let selectedCount = 0;
          for (let i = 0; i < currentKeys.length; i += 1) {
            if (selectedSet.has(currentKeys[i])) {
              selectedCount += 1;
            }
          }
          return {
            currentKeys,
            selectedSet,
            allSelected: currentKeys.length > 0 && selectedCount === currentKeys.length,
            someSelected: selectedCount > 0 && selectedCount < currentKeys.length,
          };
        };

        return (
          <View class="flex items-center justify-center">
            <Checkbox
              testID="data-table-select-all"
              checked={selectionSummary().allSelected}
              indeterminate={selectionSummary().someSelected}
              disabled={selectionSummary().currentKeys.length === 0}
              accessibilityLabel="Select all rows"
              onChange={({ checked }) => {
                const { currentKeys, selectedSet } = selectionSummary();
                if (checked) {
                  const seen = new Set(selectedSet);
                  const next = [...activeSelectedKeys()];
                  for (const key of currentKeys) {
                    if (!seen.has(key)) {
                      seen.add(key);
                      next.push(key);
                    }
                  }
                  updateSelectedKeys(next);
                } else {
                  const currentSet = new Set(currentKeys);
                  updateSelectedKeys(
                    activeSelectedKeys().filter((key) => !currentSet.has(key)),
                  );
                }
              }}
            />
          </View>
        );
      }

      if (own.renderHeaderCell) {
        return own.renderHeaderCell({
          ...headerCell,
          column: headerCell.column - 1,
        });
      }

      return (
        <Text class="text-sm font-bold text-primary-foreground truncate">
          {headerCell.title}
        </Text>
      );
    };
  };

  const renderCellProp = (): ((value: DataTableCell) => JSX.Element) | undefined => {
    if (!hasSelectionColumn()) {
      return own.renderCell;
    }
    return (cell: DataTableCell) => {
      if (cell.key === SELECT_COLUMN_KEY) {
        const currentRow = () => own.data?.[cell.row - (own.dataStart ?? 0)];
        const rowKey = () => {
          const row = currentRow();
          return row !== undefined ? resolveRowKey(row, cell.row) : "";
        };
        const isRowSelected = () =>
          currentRow() !== undefined && selectedKeySet().has(rowKey());

        return (
          <View class="flex items-center justify-center">
            <Checkbox
              testID={
                currentRow() !== undefined
                  ? `data-table-select-row-${rowKey()}`
                  : undefined
              }
              checked={isRowSelected()}
              disabled={currentRow() === undefined}
              accessibilityLabel={
                currentRow() !== undefined && rowKey() !== ""
                  ? `Select row ${rowKey()}`
                  : "Select row"
              }
              onChange={({ checked }) => {
                if (currentRow() === undefined) return;
                const key = rowKey();
                const prev = activeSelectedKeys();
                if (checked) {
                  if (!selectedKeySet().has(key)) {
                    updateSelectedKeys([...prev, key]);
                  }
                } else {
                  updateSelectedKeys(prev.filter((k) => k !== key));
                }
              }}
            />
          </View>
        );
      }

      if (own.renderCell) {
        return own.renderCell({
          ...cell,
          column: cell.column - 1,
        });
      }

      return (
        <Text
          class={cn(
            "text-sm truncate",
            cell.selected ? "text-primary-foreground" : "text-foreground",
          )}
        >
          {cell.text}
        </Text>
      );
    };
  };

  return (
    <BaseDataTable<T>
      {...rest}
      columns={effectiveColumns()}
      data={own.data}
      dataStart={own.dataStart}
      classes={mergedClasses()}
      renderHeaderCell={renderHeaderCellProp()}
      renderCell={renderCellProp()}
    />
  );
}

// ---------------------------------------------------------------------------
// Layer 2: Opt-in Signal Controller & Composable Table Chrome
// ---------------------------------------------------------------------------

/** Options accepted by `createDataTable()` for client-side sorting, search, column visibility, selection, and pagination. */
export interface CreateDataTableOptions<T = any> {
  /** Source rows array or reactive accessor. */
  data: readonly T[] | (() => readonly T[]);
  /** Column definitions array or reactive accessor. */
  columns: readonly DataTableColumn[] | (() => readonly DataTableColumn[]);
  /** Initial active sort column and direction. */
  initialSort?: DataTableSort | null;
  /** Optional custom comparators keyed by column `key`. */
  sortComparators?: Partial<Record<string, (a: T, b: T) => number>>;
  /** Initial search query string. */
  initialSearch?: string;
  /** Restricts default text search to these column keys (defaults to all visible column keys). */
  searchKeys?: readonly string[];
  /** Custom filter predicate overriding default case-insensitive substring matching. */
  filterFn?: (row: T, query: string) => boolean;
  /** Initial hidden column keys. */
  initialHiddenColumns?: readonly string[];
  /** Column keys locked against visibility toggling in `DataTableColumnToggle`. */
  lockedColumns?: readonly string[];
  /** Initial 1-based page number (defaults to `1`). */
  initialPage?: number;
  /** Number of rows per page (defaults to `10`). */
  pageSize?: number;
  /** Enables the multi-row checkbox selection column in `tableProps`. */
  selectableRows?: boolean;
  /** Initial selected row keys when selection is enabled. */
  initialSelectedRowKeys?: readonly string[];
  /** Custom row key extractor used for multi-row selection (defaults to `row.id` else `String(index)`). */
  getRowKey?: (row: T, index: number) => string;
  /** Callback fired whenever `selectedRowKeys` updates. */
  onSelectedRowKeysChange?: (keys: string[]) => void;
}

/** Reactive client-side controller returned by `createDataTable()`. */
export interface DataTableController<T = any> {
  /** Active sort descriptor, or `null` when unsorted. */
  sort: () => DataTableSort | null;
  /** Updates the active sort descriptor. */
  setSort: (sort: DataTableSort | null) => void;
  /** Current search query string. */
  search: () => string;
  /** Updates the search query and resets `page` to `1`. */
  setSearch: (query: string) => void;
  /** Currently hidden column keys. */
  hiddenColumns: () => string[];
  /** Returns whether `key` is currently visible. */
  isColumnVisible: (key: string) => boolean;
  /** Shows or hides a column by `key`. */
  setColumnVisibility: (key: string, visible: boolean) => void;
  /** Toggles visibility of a column by `key`. */
  toggleColumnVisibility: (key: string) => void;
  /** Columns with current `hidden` flags applied. */
  columns: () => DataTableColumn[];
  /** Columns eligible for toggling in `DataTableColumnToggle` (excluding locked columns). */
  toggleableColumns: () => DataTableColumn[];
  /** Filtered and sorted rows prior to pagination slicing. */
  filteredRows: () => T[];
  /** Current page slice of `filteredRows()`. */
  rows: () => T[];
  /** Total count of `filteredRows()`. */
  totalRows: () => number;
  /** Current 1-based page number. */
  page: () => number;
  /** Sets the 1-based page number clamped to `[1, pageCount()]`. */
  setPage: (page: number) => void;
  /** Current page size. */
  pageSize: () => number;
  /** Updates page size and resets `page` to `1`. */
  setPageSize: (size: number) => void;
  /** Total number of pages (at least `1`). */
  pageCount: () => number;
  /** Whether a previous page exists (`page() > 1`). */
  canPreviousPage: () => boolean;
  /** Whether a next page exists (`page() < pageCount()`). */
  canNextPage: () => boolean;
  /** Moves back one page if available. */
  previousPage: () => void;
  /** Moves forward one page if available. */
  nextPage: () => void;
  /** Whether multi-row checkbox selection is enabled on this controller. */
  readonly selectableRows: boolean;
  /** Currently selected row keys. */
  selectedRowKeys: () => string[];
  /** Replaces the selected row keys array. */
  setSelectedRowKeys: (keys: string[]) => void;
  /** Toggles a single row key in `selectedRowKeys`. */
  toggleRowSelection: (key: string) => void;
  /** Toggles selection for all rows on the current page (or `"all"` filtered rows). */
  toggleAllSelection: (scope?: "page" | "all") => void;
  /** Clears all selected row keys. */
  clearSelection: () => void;
  /** Row objects from source `data` matching `selectedRowKeys()`. */
  selectedRows: () => T[];
  /** Reactive props object for spreading directly onto `<DataTable {...controller.tableProps} />`. */
  readonly tableProps: Pick<
    DataTableProps<T>,
    | "columns"
    | "data"
    | "sort"
    | "onSortChange"
    | "selectableRows"
    | "selectedRowKeys"
    | "onSelectedRowKeysChange"
    | "getRowKey"
  >;
}

/**
 * Opt-in signal controller managing client-side sorting, live text filtering,
 * column visibility (`hidden`), multi-row selection, and bounded pagination.
 */
export function createDataTable<T = any>(
  options: CreateDataTableOptions<T>,
): DataTableController<T> {
  const sourceData = (): readonly T[] =>
    typeof options.data === "function" ? options.data() : options.data;
  const sourceColumns = (): readonly DataTableColumn[] =>
    typeof options.columns === "function" ? options.columns() : options.columns;

  const initialHidden = new Set<string>(options.initialHiddenColumns ?? []);
  for (const col of sourceColumns()) {
    if (col.hidden) {
      initialHidden.add(col.key);
    }
  }

  const lockedSet = new Set<string>(options.lockedColumns ?? []);
  lockedSet.add(SELECT_COLUMN_KEY);

  const selectableRows =
    options.selectableRows !== undefined
      ? options.selectableRows
      : options.initialSelectedRowKeys !== undefined ||
        options.onSelectedRowKeysChange !== undefined;

  const sourceIndexByRow = computed(() => {
    const objectMap = new WeakMap<object, number>();
    const primitiveMap = new Map<unknown, number>();
    const raw = sourceData();
    for (let i = 0; i < raw.length; i += 1) {
      const item = raw[i];
      if (item !== null && typeof item === "object") {
        if (!objectMap.has(item)) {
          objectMap.set(item, i);
        }
      } else if (!primitiveMap.has(item)) {
        primitiveMap.set(item, i);
      }
    }
    return { objectMap, primitiveMap };
  });

  const resolveSourceIndex = (row: T, fallbackIndex: number): number => {
    const { objectMap, primitiveMap } = sourceIndexByRow();
    if (row !== null && typeof row === "object") {
      const mapped = objectMap.get(row);
      if (mapped !== undefined) {
        return mapped;
      }
    } else {
      const mapped = primitiveMap.get(row);
      if (mapped !== undefined) {
        return mapped;
      }
    }
    return fallbackIndex;
  };

  const resolveRowKey = (row: T, fallbackIndex: number): string =>
    resolveRowKeyWith(row, resolveSourceIndex(row, fallbackIndex), options.getRowKey);

  const sortSignal = signal<DataTableSort | null>(options.initialSort ?? null);
  const searchSignal = signal<string>(options.initialSearch ?? "");
  const hiddenColumnsSignal = signal<string[]>([...initialHidden]);
  const hiddenColumnSet = computed(() => new Set(hiddenColumnsSignal()));
  const rawPageSignal = signal<number>(clampPage(options.initialPage ?? 1, Number.MAX_SAFE_INTEGER));
  const pageSizeSignal = signal<number>(normalizePageSize(options.pageSize, 10));
  const selectedRowKeysSignal = signal<string[]>(
    dedupeKeys(options.initialSelectedRowKeys ?? []),
  );
  const selectedRowKeySet = computed(() => new Set(selectedRowKeysSignal()));

  const setSelectedRowKeys = (keys: string[]) => {
    const next = dedupeKeys(keys);
    selectedRowKeysSignal.set(next);
    options.onSelectedRowKeysChange?.(next);
  };

  const columns = computed<DataTableColumn[]>(() => {
    const hiddenSet = hiddenColumnSet();
    return sourceColumns().map((col) => ({
      ...col,
      hidden: hiddenSet.has(col.key),
    }));
  });

  const toggleableColumns = computed<DataTableColumn[]>(() =>
    sourceColumns().filter((col) => !lockedSet.has(col.key)),
  );

  const isColumnVisible = (key: string): boolean =>
    !hiddenColumnSet().has(key);

  const setColumnVisibility = (key: string, visible: boolean) => {
    if (lockedSet.has(key)) return;
    const prev = hiddenColumnsSignal();
    const isHidden = hiddenColumnSet().has(key);
    if (visible && isHidden) {
      hiddenColumnsSignal.set(prev.filter((k) => k !== key));
    } else if (!visible && !isHidden) {
      hiddenColumnsSignal.set([...prev, key]);
    }
  };

  const toggleColumnVisibility = (key: string) => {
    setColumnVisibility(key, !isColumnVisible(key));
  };

  const setSearch = (query: string) => {
    searchSignal.set(query);
    rawPageSignal.set(1);
  };

  const matchedRows = computed<T[]>(() => {
    const rawRows = sourceData();
    const trimmed = searchSignal().trim();
    const normalized = trimmed.toLowerCase();

    if (!normalized) {
      return [...rawRows];
    }
    if (options.filterFn) {
      return rawRows.filter((row) => options.filterFn!(row, trimmed));
    }
    const cols = columns();
    const keys =
      options.searchKeys !== undefined
        ? options.searchKeys
        : cols.filter((c) => !c.hidden).map((c) => c.key);
    const colIndexByKey = new Map<string, number>();
    for (let i = 0; i < cols.length; i += 1) {
      colIndexByKey.set(cols[i].key, i);
    }
    const keyIndices = keys.map((key) => [key, colIndexByKey.get(key) ?? -1] as const);

    return rawRows.filter((row) =>
      keyIndices.some(([key, idx]) => {
        const val = readRowField(row, key, idx);
        return val !== null && val !== undefined
          ? String(val).toLowerCase().includes(normalized)
          : false;
      }),
    );
  });

  const filteredRows = computed<T[]>(() => {
    const base = matchedRows();
    const activeSort = sortSignal();
    if (!activeSort) {
      return base;
    }
    const { key, direction = "ascending" } = activeSort;
    const descSign = direction === "descending" ? -1 : 1;
    const customComparator = options.sortComparators?.[key];
    if (customComparator) {
      return [...base].sort((a, b) => descSign * customComparator(a, b));
    }
    const colIdx = sourceColumns().findIndex((c) => c.key === key);
    // Schwartzian transform: extract each sort value once in O(N) instead of O(N log N).
    const decorated = new Array<{ row: T; value: unknown }>(base.length);
    for (let i = 0; i < base.length; i += 1) {
      const row = base[i];
      decorated[i] = { row, value: readRowField(row, key, colIdx) };
    }
    decorated.sort((a, b) => descSign * defaultCompareValues(a.value, b.value));
    const sorted = new Array<T>(decorated.length);
    for (let i = 0; i < decorated.length; i += 1) {
      sorted[i] = decorated[i].row;
    }
    return sorted;
  });

  const totalRows = computed(() => filteredRows().length);

  const pageCount = computed(() =>
    Math.max(1, Math.ceil(totalRows() / Math.max(1, pageSizeSignal()))),
  );

  const page = computed(() => clampPage(rawPageSignal(), pageCount()));

  const setPage = (nextPage: number) => {
    rawPageSignal.set(clampPage(nextPage, pageCount()));
  };

  const setPageSize = (nextSize: number) => {
    const normalized = normalizePageSize(nextSize, -1);
    if (normalized < 1) return;
    pageSizeSignal.set(normalized);
    rawPageSignal.set(1);
  };

  const canPreviousPage = computed(() => page() > 1);
  const canNextPage = computed(() => page() < pageCount());

  const previousPage = () => {
    if (canPreviousPage()) {
      setPage(page() - 1);
    }
  };

  const nextPage = () => {
    if (canNextPage()) {
      setPage(page() + 1);
    }
  };

  const rows = computed<T[]>(() => {
    const size = pageSizeSignal();
    const start = (page() - 1) * size;
    return filteredRows().slice(start, start + size);
  });

  const toggleRowSelection = (key: string) => {
    const prev = selectedRowKeysSignal();
    if (selectedRowKeySet().has(key)) {
      setSelectedRowKeys(prev.filter((k) => k !== key));
    } else {
      setSelectedRowKeys([...prev, key]);
    }
  };

  const toggleAllSelection = (scope: "page" | "all" = "page") => {
    const targetRows = scope === "all" ? filteredRows() : rows();
    const targetKeys = dedupeKeys(
      targetRows.map((row, idx) => resolveRowKey(row, idx)),
    );
    if (targetKeys.length === 0) return;

    const current = selectedRowKeysSignal();
    const selectedSet = selectedRowKeySet();
    const allSelected = targetKeys.every((k) => selectedSet.has(k));

    if (allSelected) {
      const targetSet = new Set(targetKeys);
      setSelectedRowKeys(current.filter((k) => !targetSet.has(k)));
    } else {
      const seen = new Set(selectedSet);
      const next = [...current];
      for (const key of targetKeys) {
        if (!seen.has(key)) {
          seen.add(key);
          next.push(key);
        }
      }
      setSelectedRowKeys(next);
    }
  };

  const clearSelection = () => {
    setSelectedRowKeys([]);
  };

  const selectedRows = computed<T[]>(() => {
    const selectedSet = selectedRowKeySet();
    if (selectedSet.size === 0) return [];
    const raw = sourceData();
    const out: T[] = [];
    for (let i = 0; i < raw.length; i += 1) {
      const row = raw[i];
      if (selectedSet.has(resolveRowKeyWith(row, i, options.getRowKey))) {
        out.push(row);
      }
    }
    return out;
  });

  const tableProps: DataTableController<T>["tableProps"] = {
    get columns() {
      return columns();
    },
    get data() {
      return rows();
    },
    get sort() {
      return sortSignal();
    },
    onSortChange: (event) => {
      sortSignal.set(event.sort);
    },
  };
  if (selectableRows) {
    tableProps.selectableRows = true;
    tableProps.onSelectedRowKeysChange = setSelectedRowKeys;
    tableProps.getRowKey = resolveRowKey;
    Object.defineProperty(tableProps, "selectedRowKeys", {
      enumerable: true,
      get: selectedRowKeysSignal,
    });
  }

  return {
    sort: () => sortSignal(),
    setSort: (next) => sortSignal.set(next),
    search: () => searchSignal(),
    setSearch,
    hiddenColumns: () => hiddenColumnsSignal(),
    isColumnVisible,
    setColumnVisibility,
    toggleColumnVisibility,
    columns: () => columns(),
    toggleableColumns: () => toggleableColumns(),
    filteredRows: () => filteredRows(),
    rows: () => rows(),
    totalRows: () => totalRows(),
    page: () => page(),
    setPage,
    pageSize: () => pageSizeSignal(),
    setPageSize,
    pageCount: () => pageCount(),
    canPreviousPage: () => canPreviousPage(),
    canNextPage: () => canNextPage(),
    previousPage,
    nextPage,
    selectableRows,
    selectedRowKeys: () => selectedRowKeysSignal(),
    setSelectedRowKeys,
    toggleRowSelection,
    toggleAllSelection,
    clearSelection,
    selectedRows: () => selectedRows(),
    tableProps,
  };
}

export interface DataTableToolbarProps extends ViewProps {}

/** Composable horizontal toolbar container for `DataTableSearch`, `DataTableColumnToggle`, and custom actions. */
export function DataTableToolbar(props: DataTableToolbarProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <View
      {...rest}
      class={cn(
        "flex flex-row flex-wrap items-center justify-between gap-3",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}

export interface DataTableSearchProps
  extends Omit<InputProps, "value" | "onChange"> {
  /** Optional `createDataTable()` controller to bind search state automatically. */
  table?: DataTableController<any>;
  /** Controlled search query when used without `table`. */
  value?: string;
  /** Controlled search change handler receiving the query string. */
  onValueChange?: (value: string) => void;
  /** Native input change event forwarded alongside `table` / `onValueChange`. */
  onChange?: InputProps["onChange"];
  /** Shows a clear button when the query is non-empty (defaults to `true`). */
  clearable?: boolean;
  /** Optional leading icon override (defaults to Lucide `Search`). */
  searchIcon?: JSX.Element;
  /** Optional clear button icon override (defaults to Lucide `X`). */
  clearIcon?: JSX.Element;
  /** Additional Tailwind classes for the inner `<Input>`. */
  inputClass?: string;
  /** Additional Tailwind classes for the outer bordered search box. */
  containerClass?: string;
  /** Additional Tailwind classes for the outer bordered search box (merged after `containerClass`). Use `inputClass` to style the inner `<Input>`. */
  class?: string;
  /** Inline style forwarded to the inner `<Input>` (use `containerStyle` for the outer search box). */
  style?: InputProps["style"];
  /** Inline style for the outer bordered search box (use `style` for the inner `<Input>`). */
  containerStyle?: StyleProp<ViewStyle>;
  /** Optional `testID` for the outer bordered search box. */
  containerTestID?: string;
  /** Optional `testID` for the clear button. */
  clearTestID?: string;
  /** Accessibility label for the clear button (defaults to `"Clear search"`). */
  clearAccessibilityLabel?: string;
}

const SEARCH_CONTAINER_CLASSES =
  "flex flex-row items-center h-10 w-full max-w-xs rounded-(--radius) border-2 border-border bg-secondary text-foreground shadow-[4px_4px_0_0_var(--border)] focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2";

/** Live search input with leading `Search` Chrome Icon and clear button wired to `createDataTable()` or controlled props. */
export function DataTableSearch(props: DataTableSearchProps) {
  const [own, rest] = split(props, [
    "table",
    "value",
    "onValueChange",
    "onChange",
    "clearable",
    "searchIcon",
    "clearIcon",
    "inputClass",
    "containerClass",
    "containerStyle",
    "containerTestID",
    "clearTestID",
    "clearAccessibilityLabel",
    "placeholder",
    "disabled",
    "class",
  ]);

  const internalValue = signal("");
  const currentValue = () =>
    own.value !== undefined
      ? own.value
      : own.table !== undefined
        ? own.table.search()
        : internalValue();

  const updateValue = (next: string) => {
    if (own.value === undefined && own.table === undefined) {
      internalValue.set(next);
    }
    own.table?.setSearch(next);
    own.onValueChange?.(next);
    own.onChange?.({ value: next });
  };

  const isClearable = () => own.clearable ?? true;

  return (
    <View
      testID={own.containerTestID}
      style={own.containerStyle}
      class={cn(
        SEARCH_CONTAINER_CLASSES,
        own.disabled && "opacity-50",
        own.containerClass,
        own.class,
      )}
    >
      <View class="ps-3 flex items-center justify-center text-foreground opacity-75">
        {own.searchIcon !== undefined ? (
          own.searchIcon
        ) : (
          <Icon icon={Search} size={16} />
        )}
      </View>
      <Input
        {...rest}
        value={currentValue()}
        disabled={own.disabled}
        placeholder={own.placeholder ?? "Search..."}
        onChange={(event) => updateValue(event.value)}
        class={cn(
          "h-full flex-1 border-0 bg-transparent px-2.5 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 disabled:opacity-100",
          own.inputClass,
        )}
      />
      {() =>
        isClearable() && currentValue().length > 0 ? (
          <Button
            testID={own.clearTestID}
            variant="noShadow"
            size="icon-xs"
            disabled={own.disabled}
            accessibilityLabel={own.clearAccessibilityLabel ?? "Clear search"}
            onPress={() => updateValue("")}
            class="me-1.5 border-0 bg-transparent text-foreground shadow-none"
          >
            {own.clearIcon !== undefined ? (
              own.clearIcon
            ) : (
              <Icon icon={X} size={14} />
            )}
          </Button>
        ) : null
      }
    </View>
  );
}

export interface DataTableColumnToggleProps
  extends Omit<DropdownMenuProps, "children"> {
  /** Optional `createDataTable()` controller providing columns and visibility actions. */
  table?: DataTableController<any>;
  /** Explicit column definitions when used without `table`. */
  columns?: readonly DataTableColumn[];
  /** Explicit hidden column keys when used without `table`. */
  hiddenColumns?: readonly string[];
  /** Explicit visibility toggle handler when used without `table`. */
  onToggleColumn?: (key: string, visible: boolean) => void;
  /** Column keys excluded from toggling (in addition to `__select__`). */
  lockedColumns?: readonly string[];
  /** Default trigger button label (defaults to `"Columns"`). */
  label?: string;
  /** Optional Chrome Icon override on the default trigger button (defaults to `ChevronDown`). */
  icon?: JSX.Element;
  /** Optional menu heading label (defaults to `"Toggle columns"`). */
  menuLabel?: string;
  /** Additional Tailwind classes for the default trigger button. */
  triggerClass?: string;
  /** Optional `testID` forwarded to the default trigger button (falls back to `testID`). */
  triggerTestID?: string;
  /** Optional `testID` forwarded to `DropdownMenu`. */
  menuTestID?: string;
}

/** `DropdownMenu` column visibility toggle built with `DropdownMenuCheckboxItem`s for non-locked columns. */
export function DataTableColumnToggle(props: DataTableColumnToggleProps) {
  const [own, rest] = split(props, [
    "table",
    "columns",
    "hiddenColumns",
    "onToggleColumn",
    "lockedColumns",
    "label",
    "icon",
    "menuLabel",
    "trigger",
    "triggerClass",
    "triggerTestID",
    "menuTestID",
    "testID",
    "align",
    "placement",
  ]);

  const toggleableCols = () => {
    if (own.table && !own.columns) {
      const base = own.table.toggleableColumns();
      if (!own.lockedColumns?.length) return base;
      const locked = new Set(own.lockedColumns);
      return base.filter((c) => !locked.has(c.key));
    }
    const locked = new Set(own.lockedColumns ?? []);
    locked.add(SELECT_COLUMN_KEY);
    return (own.columns ?? []).filter((c) => !locked.has(c.key));
  };

  const isVisible = (key: string): boolean => {
    if (own.hiddenColumns !== undefined) {
      return !own.hiddenColumns.includes(key);
    }
    if (own.table) {
      return own.table.isColumnVisible(key);
    }
    return true;
  };

  const handleToggle = (key: string, visible: boolean) => {
    own.table?.setColumnVisibility(key, visible);
    own.onToggleColumn?.(key, visible);
  };

  const triggerElement = () =>
    own.trigger !== undefined ? (
      own.trigger
    ) : (
      <Button
        testID={own.triggerTestID ?? own.testID}
        variant="neutral"
        size="sm"
        class={cn("gap-2", own.triggerClass)}
      >
        <Text class="text-sm font-medium text-foreground">
          {own.label ?? "Columns"}
        </Text>
        {own.icon !== undefined ? own.icon : <Icon icon={ChevronDown} size={14} />}
      </Button>
    );

  return (
    <DropdownMenu
      {...rest}
      testID={own.menuTestID}
      placement={own.placement ?? "bottom"}
      align={own.align ?? "end"}
      trigger={triggerElement()}
    >
      <DropdownMenuLabel>{own.menuLabel ?? "Toggle columns"}</DropdownMenuLabel>
      <DropdownMenuSeparator />
      {() =>
        toggleableCols().map((col) => (
          <DropdownMenuCheckboxItem
            testID={`data-table-column-toggle-${col.key}`}
            checked={isVisible(col.key)}
            closeOnSelect={false}
            onCheckedChange={(checked) => handleToggle(col.key, checked)}
          >
            {col.title ?? col.key}
          </DropdownMenuCheckboxItem>
        ))
      }
    </DropdownMenu>
  );
}

export interface DataTablePaginationProps extends ViewProps {
  /** Optional `createDataTable()` controller providing page bounds and selection summary. */
  table?: DataTableController<any>;
  /** Controlled 1-based current page when used without `table`. */
  page?: number;
  /** Controlled total page count when used without `table`. */
  pageCount?: number;
  /** Controlled total filtered row count when used without `table`. */
  totalRows?: number;
  /** Optional selected row count displayed in the summary readout. */
  selectedCount?: number;
  /** Page change handler invoked when Previous or Next is pressed. */
  onPageChange?: (page: number) => void;
  /** Label for the Previous button (defaults to `"Previous"`). */
  previousLabel?: string;
  /** Label for the Next button (defaults to `"Next"`). */
  nextLabel?: string;
  /** Optional icon override for Previous button (defaults to `ChevronLeft`). */
  previousIcon?: JSX.Element;
  /** Optional icon override for Next button (defaults to `ChevronRight`). */
  nextIcon?: JSX.Element;
  /** Optional custom summary text formatter. */
  summary?: (info: {
    page: number;
    pageCount: number;
    totalRows: number;
    selectedCount: number;
  }) => string;
  /** Optional `testID` for the Previous button. */
  previousTestID?: string;
  /** Optional `testID` for the Next button. */
  nextTestID?: string;
  /** Optional `testID` for the summary text. */
  summaryTestID?: string;
}

/** Pagination footer with row/selection summary and bound-disabled Previous/Next `Button`s. */
export function DataTablePagination(props: DataTablePaginationProps) {
  const [own, rest] = split(props, [
    "table",
    "page",
    "pageCount",
    "totalRows",
    "selectedCount",
    "onPageChange",
    "previousLabel",
    "nextLabel",
    "previousIcon",
    "nextIcon",
    "summary",
    "previousTestID",
    "nextTestID",
    "summaryTestID",
    "class",
  ]);

  const currentPage = () => own.page ?? own.table?.page() ?? 1;
  const totalPages = () => Math.max(1, own.pageCount ?? own.table?.pageCount() ?? 1);
  const totalCount = () => own.totalRows ?? own.table?.totalRows() ?? 0;
  const selectedTotal = () =>
    own.selectedCount ?? own.table?.selectedRowKeys().length ?? 0;

  const canPrev = () => currentPage() > 1;
  const canNext = () => currentPage() < totalPages();

  const handlePrevious = () => {
    if (!canPrev()) return;
    if (own.onPageChange) {
      own.onPageChange(currentPage() - 1);
    } else {
      own.table?.previousPage();
    }
  };

  const handleNext = () => {
    if (!canNext()) return;
    if (own.onPageChange) {
      own.onPageChange(currentPage() + 1);
    } else {
      own.table?.nextPage();
    }
  };

  const summaryText = () => {
    const info = {
      page: currentPage(),
      pageCount: totalPages(),
      totalRows: totalCount(),
      selectedCount: selectedTotal(),
    };
    if (own.summary) {
      return own.summary(info);
    }
    const rowLabel = info.totalRows === 1 ? "1 row" : `${info.totalRows} rows`;
    const pagePart = `Page ${info.page} of ${info.pageCount} (${rowLabel})`;
    return info.selectedCount > 0
      ? `${info.selectedCount} selected • ${pagePart}`
      : pagePart;
  };

  return (
    <View
      {...rest}
      class={cn(
        "flex flex-row flex-wrap items-center justify-between gap-3",
        own.class,
      )}
    >
      <Text testID={own.summaryTestID} class="text-sm font-medium text-foreground">
        {summaryText()}
      </Text>
      <View class="flex flex-row items-center gap-2">
        <Button
          testID={own.previousTestID}
          variant="neutral"
          size="sm"
          disabled={!canPrev()}
          accessibilityLabel={own.previousLabel ?? "Previous page"}
          onPress={handlePrevious}
        >
          {own.previousIcon !== undefined ? (
            own.previousIcon
          ) : (
            <Icon icon={ChevronLeft} size={14} />
          )}
          <Text class="text-sm font-medium text-foreground">
            {own.previousLabel ?? "Previous"}
          </Text>
        </Button>
        <Button
          testID={own.nextTestID}
          variant="neutral"
          size="sm"
          disabled={!canNext()}
          accessibilityLabel={own.nextLabel ?? "Next page"}
          onPress={handleNext}
        >
          <Text class="text-sm font-medium text-foreground">
            {own.nextLabel ?? "Next"}
          </Text>
          {own.nextIcon !== undefined ? (
            own.nextIcon
          ) : (
            <Icon icon={ChevronRight} size={14} />
          )}
        </Button>
      </View>
    </View>
  );
}
