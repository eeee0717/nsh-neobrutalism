# Invariants, Proofs, and Eliminated Counterexamples

This document specifies the implicit invariants verified across `nsh-neobrutalism`, how each invariant is proved (Exhaustive Finite-Domain Check, Bounded BFS Model Check, or Algebraic + Property Fuzzing), and the concrete counterexamples uncovered and fixed during formal verification.

Machine-checked suites:
- Pure-logic 34-bug Property-Based Tests: [`tests/bugs.pbt.test.mjs`](../tests/bugs.pbt.test.mjs) (`bun run test:pbt`)
- Headless NSH stateful & UI Property Tests: [`examples/docs/tests/pbt-ui.test.tsx`](../examples/docs/tests/pbt-ui.test.tsx) (`bun run test`)
- Exhaustive & Bounded-BFS Proof Suite: [`tests/invariants.proof.test.mjs`](../tests/invariants.proof.test.mjs) (`bun run test:proof`)

---

## 1. Formally Proven Invariants (Exhaustive / Model-Checked)

| ID | Subsystem | Mathematical Statement | Verification Method | Domain / State Space |
| --- | --- | --- | --- | --- |
| `INV-THEME-01` | `theme-config.ts` | For all 30 built-in palettes `(mode, name)` and normalized overrides, `light` & `dark` share identical token key sets, `light !== dark` by reference, `light.primary === dark.primary === palette.main`, `light.background === palette.bg`, `dark.background` is Plan A 18%-L dark tint, `dark.secondaryBackground === "#212121"`, radius $\ge 0$px, no `-0px`, and WeakMap cache hits always clone shallowly. | Exhaustive finite check (`PROOF-01`) + PBT (`BUG-05`) | 60 variants (30 palettes × Light/Dark) × 250 fuzzed overrides |
| `INV-CONTRAST-01` | `theme-config.ts`, `Alert`, `Checkbox`, `Menu` | Across all 60 variants (30 palettes × Light/Dark), `foreground` achieves $\ge 7.0:1$ (WCAG AAA) on both `bg` and `secondaryBackground`, `primaryForeground` achieves $\ge 4.5:1$ on `destructive` (`#FF4D50`/`#000000` = 6.48:1), `mainForeground` achieves $\ge 4.5:1$ (WCAG AA) on `main`, and dark `ring` / `chart-active-dot` achieve $\ge 7.0:1$ on dark surfaces. | Exhaustive WCAG 2.1 luminance check (`PROOF-01`) | 60 × 5 surface pairs |
| `INV-FIELD-01` | `internal/field.ts`, `pure-helpers.ts` | Control-level `invalid` / `accessibilityDescribedBy` strictly override `FieldControlContext` whenever `!== undefined` (including `null` / `false`), while `resolveDescribedBy(err, desc) === err ?? desc ?? null`. | Exhaustive truth table (`PROOF-02`) | $3 \times 3 \times 3 \times 4 = 108$ + $4 = 112$ states |
| `INV-CAL-01` | `internal/geometry.ts`, `Calendar` | For every `firstDayOfWeek` $\in [-14, 21]$ and valid weekday date, `calendarWeekdayColumn` $\in \{0..6\}$ and induces a bijection over $\{0..6\}$ for every fixed week start; `numberOfMonths` $\in [1, 24]$. | Exhaustive grid check (`PROOF-03`) + PBT (`BUG-21`) | $36 \times 7 = 252$ states |
| `INV-OTP-01` | `internal/geometry.ts`, `InputOTP` | For every clamped length $L \in [1, 128]$ and finite/non-finite group count $G$, `computeOtpGroupCounts(L, G)` outputs parts $p_i \ge 1$ with $\sum p_i = L$ and $\max(p_i) - \min(p_i) \le 1$. | Exhaustive finite check (`PROOF-04`) + PBT (`BUG-11`) | $12 \times 19 = 228$ grid + extreme float fuzzing |
| `INV-STYLE-01` | `internal/pure-helpers.ts` | `mergeStyleProps(a, b)` satisfies `undefined` left/right identity and `[a, b]` override precedence. | Exhaustive shape check (`PROOF-05`) + PBT (`BUG-01`) | $3 \times 3 = 9$ shape combinations |
| `INV-LINT-01` | `lint/class-classifier.mjs` | O(1) prefix-set classification (`matchesPrefixSet`) is semantically identical to linear `Array.prototype.some(startsWith)` across all 57 layout prefixes, 21 appearance prefixes, modifiers, `!` prefixes, and v4 trailing `!` tokens. | Exhaustive token check (`PROOF-06`) + TSX fuzzer (`BUG-30`) | $5 \times 90 \times 2 = 900$ structured tokens + 150 random TSX ASTs |
| `INV-TOAST-01` | `internal/toast-manager.ts` | Over all reachable lifecycles ($N=2$ concurrent IDs): (1) `dataById.keys() === mountedIds`, (2) `endingIds === {id | status === "ending"}`, (3) `update` and `promise` settlement cannot resurrect `ending` or `absent` toasts, (4) `onDismiss` fires $\le 1$ time per mount episode, and (5) repeated `advance` empties any reachable state in $\le 3$ steps. | Bounded BFS model check (`PROOF-07`) + live 80-step PBT (`BUG-18`) | Complete reachable transition graph |

---

## 2. Algebraic & State-Machine Invariants (Property-Tested)

- **`DataTable` Comparator & Controller (`INV-DT-01`, `BUG-26`)**: `defaultCompareValues(a, b)` defines a strict weak order (irreflexive, antisymmetric, transitive) across numbers, booleans, valid & invalid `Date`s, strings, objects, `null`, and `undefined` via rank stratification + NaN normalization. Randomized 80-step `createDataTable` operation sequences maintain $1 \le \text{page} \le \text{pageCount}$, integer `pageSize` $\ge 1$, deduplicated `selectedRowKeys`, locked-column retention, and `totalRows === filteredRows.length`.
- **`Form` Validation & Async Concurrency (`INV-FORM-01`, `BUG-12`)**: Prototype-key safety (`Object.hasOwn`), root-level schema error capture (`key = ""`), synchronous-throw isolation in async handlers, and monotonic `submitSeq` / `resetCount` barriers preventing stale submissions from mutating post-reset state.
- **`Progress` Overflow-Safe Normalization (`INV-PROG-01`, `BUG-19`)**: Halved span division guarantees finite output $\in [0, 100]$ even at `[-1e308, 1e308]`.
- **`Carousel` RTL Bijection (`INV-CAR-01`, `BUG-20`)**: `nearestOffset` and `rtlPageMap` return valid in-bounds indices even under degenerate viewports/widths.
- **`Website URLs & Native Preview (`INV-WEB-01`, `BUG-31`, `BUG-32`, `BUG-33`)**: `withTrailingSlash` is idempotent, Astro sitemap excludes `/` and `/docs/nsh/*`, `normalizeStyling` never mutates `defaultStyling` or emits `-0`, and `preserveAnimatedSnapping` restores exact `[value, priority]` CSS tuples.

---

## 3. Concrete Counterexamples Discovered and Fixed

1. **`DataTable` Non-Transitive Comparator & Edge State (`src/internal/datatable-logic.ts`, `DataTable.tsx`)**:
   - *Before*: `new Date("invalid")` fell through raw `Date` comparison (`NaN`), breaking transitivity against numbers (`10 < NaN` false, `NaN < 10` false, while `"a"` compared `< 10` differently); `clampPage(NaN)` returned `NaN`; `normalizePageSize(Infinity)` or `0.5` leaked invalid page sizes; `""` row keys fell back to `index` in one codepath; `row[key]` read `Object.prototype.toString`.
   - *Fix*: Rank-stratified `defaultCompareValues` treating `NaN` & invalid `Date` as nullish, `Object.hasOwn` guards, strict finite integer clamping, `Set` / `Map` O(1) selection & row lookup (**88.3x** / **194.2x** in microbenchmarks).
2. **`Form` Prototype Keys, Root Errors & Async Races (`src/internal/form-logic.ts`, `Form.tsx`)**:
   - *Before*: Standard Schema root issues (`path: []`) were dropped; prototype field names (`toString`, `constructor`) collided on unguarded property checks; unhandled rejections escaped fire-and-forget `setValue`/`blur`; sync throws leaked `isSubmitting = true`.
   - *Fix*: Root issues map to `""`, `Object.hasOwn` guards everywhere, `try/finally` + `submitSeq`/`resetCount` cancellation, `.catch(() => {})` on background revalidation.
3. **`ToastManager` Premature Data Deletion & Resurrection (`src/internal/toast-manager.ts`, `pure-helpers.ts`)**:
   - *Before*: `advance()` ran `onDismiss` callbacks before clearing `dataById`, risking re-entrant stale reads; dismissed/ending toasts could be updated or resurrected by settling `promise()` handlers; negative/NaN timeouts leaked raw; `motionsEqual({}, undefined)` threw `TypeError` (caught by `BUG-18` PBT!).
   - *Fix*: `endingIds` O(1) guard blocks updates/settlements after dismiss, `dataById.delete` precedes `onDismiss`, safe finite timeout clamping, and `!a || !b` null/undefined guard in `motionsEqual`.
4. **`InputOTP` `1e308` Array RangeError & `Calendar` Unbounded Months (`src/internal/geometry.ts`)**:
   - *Before*: Caught by `BUG-11` PBT (`Counterexample: [1e+308, 1e+308]`): `Number.isFinite(1e308)` passed, crashing `new Array(count)` with `RangeError`; `normalizeNumberOfMonths(1e308)` produced unbounded layout widths.
   - *Fix*: Bounded upper caps (`MAX_OTP_SLOTS = 128`, `maxMonths = 24`).
5. **`Marquee` Speed `0` vs Near-Zero Overflow (`src/components/Marquee.tsx`)**:
   - *Before*: Near-zero positive speed could overflow `duration` to `Infinity`; rewriting it initially broke explicit `speed={0}` stop guard (caught by `marquee.test.tsx`).
   - *Fix*: Explicitly preserve `speed <= 0 => 0` while clamping `!Number.isFinite(ms) => 0`.
6. **`ContextMenu` Raw Tokens & WCAG Contrast (`src/components/ContextMenu.tsx`)**:
   - *Before*: Destructive item used hardcoded `bg-red-500 text-white` (3.76:1 contrast < 4.5:1 AA, violating `no-raw-tokens`).
   - *Fix*: Migrated to semantic `data-destructive:bg-destructive data-destructive:text-foreground` (6.48:1 WCAG AA).
7. **NSH Reactive Context Getter Pitfall (`Dialog.tsx`, `AlertDialog.tsx`, `internal/modal.tsx`)**:
   - *Before*: Passing `ctx={DialogContext()}` inline as a JSX prop compiled to a lazy getter evaluated when `onPress` ran outside `DialogContext.Provider`, returning the no-op default context.
   - *Fix*: Eagerly capture `const ctx = DialogContext()` (and `own.ctx`) before JSX return.
8. **TSX Scanner & Classifier Edge Bugs (`lint/tsx-scanner.mjs`, `lint/class-classifier.mjs`, `lint/oxlint-plugin.mjs`)**:
   - *Before*: Unbalanced `[` swallowed trailing classes, Tailwind v4 trailing `!` (`bg-red-500!`) bypassed token detection, `<DataTable<Row> />` closed early on nested `>`, and regex/comment literals could trigger false JSX matches.
   - *Fix*: Recovery split on unbalanced `[`, leading & trailing `!` stripping, bracket/generic depth tracking, and comment/regex skipping.
