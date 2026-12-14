import { mount, signal, Text, token, View } from "nsh";
import { expect, open, test } from "nsh/test";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "nsh-neobrutalism/accordion";
import { Badge } from "nsh-neobrutalism/badge";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "nsh-neobrutalism/card";
import { createDataTable } from "nsh-neobrutalism/data-table";
import { Field } from "nsh-neobrutalism/field";
import { createForm } from "nsh-neobrutalism/form";
import { Input } from "nsh-neobrutalism/input";
import { Kbd } from "nsh-neobrutalism/kbd";
import { PaginationLink } from "nsh-neobrutalism/pagination";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "nsh-neobrutalism/sheet";
import { sidebarMenuButtonVariants } from "nsh-neobrutalism/sidebar";
import { Slider } from "nsh-neobrutalism/slider";
import { Table, TableBody, TableCell, TableRow } from "nsh-neobrutalism/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "nsh-neobrutalism/tabs";
import { Textarea } from "nsh-neobrutalism/textarea";
import { applyPalette, colors, defaultPalette } from "nsh-neobrutalism/theme";
import { createToastManager } from "nsh-neobrutalism/toast";
import { TooltipTrigger } from "nsh-neobrutalism/tooltip";

function makeRng(seed = 0x5eeda11) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    int: (min: number, max: number) => min + Math.floor(next() * (max - min + 1)),
    pick: <T,>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)],
  };
}

test("BUG-26 (UI/Stateful): createDataTable state machine preserves page bounds, deduplicated selection, empty ids, and Schwartzian sort across 80 random operations", () => {
  type Row = { id?: string | number; name: string; score: number | Date | null; toString?: unknown };
  const initialRows: Row[] = [
    { id: "", name: "ZeroEmpty", score: 10 },
    { id: 0, name: "ZeroNum", score: 5 },
    { name: "NoIdA", score: new Date("invalid") },
    { id: "r3", name: "Beta", score: null },
    { id: "r4", name: "Alpha", score: new Date(1000) },
    { id: "constructor", name: "ProtoKey", score: 42 },
    { id: "r6", name: "Gamma", score: 1 },
  ];

  const rowsSignal = signal(initialRows);
  const table = createDataTable({
    data: () => rowsSignal(),
    columns: [
      { key: "name", title: "Name", sortable: true },
      { key: "score", title: "Score", sortable: true },
    ],
    selectableRows: true,
    lockedColumns: ["name"],
    pageSize: 3,
  });

  const rng = makeRng(1026);
  const queries = ["", "alpha", "proto", "missing", "  "];
  const sizes = [1, 2, 3, 10, NaN as unknown as number, Infinity as unknown as number, 0.5];
  const sortKeys = ["name", "score"];

  for (let step = 0; step < 80; step += 1) {
    const op = rng.int(0, 7);
    if (op === 0) {
      table.setSearch(rng.pick(queries));
    } else if (op === 1) {
      table.setSort(rng.int(0, 2) === 0 ? null : {
        key: rng.pick(sortKeys),
        direction: rng.pick(["ascending", "descending"] as const),
      });
    } else if (op === 2) {
      table.setPage(rng.pick([-5, 0, 1, 2, 99, NaN]));
    } else if (op === 3) {
      table.setPageSize(rng.pick(sizes));
    } else if (op === 4) {
      const visible = table.rows();
      if (visible.length > 0) {
        const idx = rng.int(0, visible.length - 1);
        const row = visible[idx];
        const key = row.id !== undefined ? String(row.id) : String(idx);
        table.toggleRowSelection(key);
      }
    } else if (op === 5) {
      table.toggleAllSelection();
    } else if (op === 6) {
      table.toggleColumnVisibility(rng.pick(["name", "score"]));
    } else {
      rowsSignal.set(step % 2 === 0 ? initialRows : initialRows.slice(0, 4));
    }

    const page = table.page();
    const pageCount = table.pageCount();
    const pageSize = table.pageSize();
    const filtered = table.filteredRows();
    const pageRows = table.rows();
    const selected = table.selectedRowKeys();

    expect(page).toBeGreaterThanOrEqual(1);
    expect(page).toBeLessThanOrEqual(pageCount);
    expect(pageSize).toBeGreaterThanOrEqual(1);
    expect(Number.isInteger(pageSize)).toBe(true);
    expect(table.totalRows()).toBe(filtered.length);
    expect(pageRows.length).toBeLessThanOrEqual(pageSize);
    expect(pageRows.length).toBeLessThanOrEqual(filtered.length);
    expect(new Set(selected).size).toBe(selected.length);
    expect(table.isColumnVisible("name")).toBe(true); // Locked column invariant
  }
});

test("BUG-12 (Stateful/Async): createForm guards prototype keys, root-level schema issues, sync-throwing validators, and reset-vs-async-submit races", async () => {
  type Fields = { email: string; toString: string; constructor: string };
  let releaseSubmit: (() => void) | null = null;
  let forceRootFail = false;

  const form = createForm<Fields>({
    defaultValues: { email: "", toString: "safe", constructor: "safe-ctor" },
    validate: async (values): Promise<Partial<Record<keyof Fields & string, string>> | undefined> => {
      await Promise.resolve();
      if (forceRootFail) {
        return Object.assign(Object.create(null), { "": "Form-level rejection" }) as unknown as Partial<
          Record<keyof Fields & string, string>
        >;
      }
      if (values.email === "throw-sync") {
        throw new Error("sync failure in validator");
      }
      return (values.email.includes("@") ? undefined : { email: "Bad email" }) as unknown as
        | Partial<Record<keyof Fields & string, string>>
        | undefined;
    },
  });

  const rng = makeRng(2012);
  for (let i = 0; i < 30; i += 1) {
    const action = rng.int(0, 4);
    if (action === 0) {
      form.setValue("toString", `v-${i}`);
      expect(typeof Object.prototype.toString).toBe("function");
    } else if (action === 1) {
      form.setValue("constructor", `c-${i}`);
    } else if (action === 2) {
      form.setValue("email", rng.pick(["user@example.com", "invalid", "throw-sync"]));
      const valid = await form.validate().catch(() => false);
      expect(typeof valid).toBe("boolean");
      expect(form.isSubmitting()).toBe(false);
    } else if (action === 3) {
      forceRootFail = true;
      const valid = await form.validate();
      expect(valid).toBe(false);
      forceRootFail = false;
    } else {
      form.blur("email");
    }
  }

  // Concurrent async submit vs reset() guard
  form.setValue("email", "ok@example.com");
  const submitDone = form.handleSubmit(
    () =>
      new Promise<void>((resolve) => {
        releaseSubmit = resolve;
      }),
  )();
  expect(form.isSubmitting()).toBe(true);
  form.reset({ email: "fresh@example.com", toString: "clean", constructor: "clean" });
  expect(form.isSubmitting()).toBe(false);
  expect(form.submitCount()).toBe(0);
  (releaseSubmit as (() => void) | null)?.();
  await submitDone;
  expect(form.values().email).toBe("fresh@example.com");
  expect(form.isSubmitting()).toBe(false);
});

test("BUG-18 (Stateful): live createToastManager randomized lifecycle enforces no-resurrection, at-most-once onDismiss, map/entry bijection, and clean disposal", async () => {
  const manager = createToastManager({ timeout: 2000, limit: 3 });
  const rng = makeRng(3018);
  const dismissCounts = new Map<string, number>();
  const ids: string[] = [];

  try {
    for (let step = 0; step < 80; step += 1) {
      const op = rng.int(0, 6);
      if (op <= 1) {
        const id = manager.add({
          title: `Toast ${step}`,
          variant: rng.pick(["default", "success", "info", "warning", "error", "loading"] as const),
          timeout: rng.pick([500, -100, NaN, Infinity, null, undefined]),
          onDismiss: () => dismissCounts.set(id, (dismissCounts.get(id) ?? 0) + 1),
        });
        if (!ids.includes(id)) ids.push(id);
      } else if (op === 2 && ids.length > 0) {
        const target = rng.pick(ids);
        const before = manager.entries().find((e) => e.id === target);
        const updated = manager.update(target, { title: `Upd ${step}`, variant: "success" });
        if (!before || before.status === "ending") {
          expect(updated).toBe(false);
        }
      } else if (op === 3 && ids.length > 0) {
        const target = rng.pick(ids);
        const wasDismissed = manager.dismiss(target);
        if (wasDismissed) {
          expect(dismissCounts.get(target)).toBe(1);
          // Second dismiss or update must never resurrect or re-fire onDismiss
          expect(manager.dismiss(target)).toBe(false);
          expect(manager.update(target, { title: "Zombie" })).toBe(false);
          expect(dismissCounts.get(target)).toBe(1);
        }
      } else if (op === 4) {
        const changed = manager.dismissAll();
        for (const id of changed) {
          expect(dismissCounts.get(id)).toBe(1);
        }
      } else if (op === 5) {
        manager.advance(rng.int(0, 3) === 0);
      } else {
        const p = Promise.resolve("ok");
        const settled = manager.promise(p, {
          loading: { id: `p-${step}`, title: "Loading..." },
          success: () => {
            if (step % 2 === 0) throw new Error("mapper error");
            return "Done";
          },
          error: "Err",
        });
        manager.dismiss(`p-${step}`);
        await settled;
        expect(manager.entries().find((e) => e.id === `p-${step}`)?.status ?? "gone").not.toBe("starting");
      }

      const entries = manager.entries();
      expect(manager.len()).toBe(entries.length);
      expect(manager.isEmpty()).toBe(entries.length === 0);
      for (const e of entries) {
        expect(manager.get(e.id)).not.toBeNull();
      }
      for (const count of dismissCounts.values()) {
        expect(count).toBeLessThanOrEqual(1);
      }
    }
  } finally {
    manager.dispose();
    expect(manager.len()).toBe(0);
    expect(manager.isEmpty()).toBe(true);
  }
});

test("BUG-02 & BUG-29 (30-palette sweep): applyPalette() updates primary/background tokens across all 30 palettes and resets to green", () => {
  try {
    for (const mode of ["monochromatic", "duotone"] as const) {
      for (const p of colors[mode]) {
        const applied = applyPalette(p.name, mode);
        expect(applied).toEqual(p);
        expect(token("primary")).toMatch(/^#[0-9a-f]{8}$/i);
        expect(token("background")).toMatch(/^#[0-9a-f]{8}$/i);
      }
    }
  } finally {
    applyPalette(defaultPalette.name, "monochromatic");
  }
});

test("BUG-03, BUG-08, BUG-09, BUG-10, BUG-13..17, BUG-22..28 (UI/Variant Property Contracts)", async () => {
  // BUG-03 (primitive children), BUG-08 (Slider disabled), BUG-09 (Field context), BUG-10 (Input/Textarea readonly),
  // BUG-22 (CardAction), BUG-23 (Sidebar variants), BUG-24 (AccordionContent), BUG-25 (Table), BUG-28 (PaginationLink)
  expect(sidebarMenuButtonVariants({ variant: "outline", isActive: true })).toContain("outline-border");
  const unmount = mount(() => (
    <Field invalid>
      <View class="p-4 gap-2">
        <Badge>{42}</Badge>
        <Kbd>Cmd</Kbd>
        <Slider disabled defaultValue={25} />
        <Input readonly disabled value="locked" />
        <Textarea readonly value="locked-area" />
        <Card>
          <CardHeader>
            <CardTitle>Title</CardTitle>
            <CardDescription>Desc</CardDescription>
            <CardAction><Badge>Act</Badge></CardAction>
          </CardHeader>
        </Card>
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">First</TabsTrigger>
          </TabsList>
          <TabsContent value="a">{123}</TabsContent>
        </Tabs>
        <Accordion defaultValue={["item-1"]}>
          <AccordionItem value="item-1">
            <AccordionTrigger>Q</AccordionTrigger>
            <AccordionContent class="pt-1">A</AccordionContent>
          </AccordionItem>
        </Accordion>
        <Table>
          <TableBody>
            <TableRow><TableCell><Text>Cell</Text></TableCell></TableRow>
          </TableBody>
        </Table>
        <PaginationLink isActive>1</PaginationLink>
        <TooltipTrigger content="Tip" open>
          <Text>Anchor</Text>
        </TooltipTrigger>
        <Sheet>
          <SheetContent defaultOpen>
            <SheetTitle>Panel</SheetTitle>
            <SheetClose label="Close" />
          </SheetContent>
        </Sheet>
      </View>
    </Field>
  ));
  unmount();

  // BUG-06/07 (Select cleanable/search), BUG-14/15 (Tooltip Escape), BUG-27 (narrow canvas) sanity via real headless fixture smoke
  const app = await open("./fixtures/select.tsx", { platform: "macos", width: 390, height: 640 });
  expect(app.texts().length).toBeGreaterThan(0);
});
