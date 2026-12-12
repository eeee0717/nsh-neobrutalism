import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { runCli } from "./cli.mjs";
import { COMPONENT_EXPORTS, WRAPPED_BASE_COMPONENTS } from "./component-metadata.mjs";
import plugin from "./oxlint-plugin.mjs";
import presetConfig, { preset, rules } from "./preset.mjs";
import { scanTsxSource } from "./tsx-scanner.mjs";

function expectRuleIds(source, expectedIds) {
  const diags = scanTsxSource(source);
  assert.deepEqual(
    diags.map((d) => d.ruleId),
    expectedIds,
    `Unexpected diagnostics for source:\n${source}\nGot: ${JSON.stringify(diags, null, 2)}`,
  );
  return diags;
}

function runPluginVisitor(ruleName, visitFn) {
  const reports = [];
  const rule = plugin.rules[ruleName];
  assert.ok(rule, `Missing rule ${ruleName}`);
  const visitors = rule.create({
    report(entry) {
      reports.push(entry);
    },
  });
  visitFn(visitors);
  return reports;
}

test("preset exports valid jsPlugins and all 7 rules", () => {
  assert.equal(presetConfig, preset);
  assert.equal(preset.jsPlugins.length, 1);
  assert.equal(preset.jsPlugins[0].name, "nsh-neobrutalism");
  assert.ok(fs.existsSync(preset.jsPlugins[0].specifier));
  assert.equal(Object.keys(rules).length, 7);
  for (const fullKey of Object.keys(rules)) {
    const short = fullKey.replace(/^nsh-neobrutalism\//, "");
    assert.ok(plugin.rules[short], `Plugin must define ${short}`);
  }
  assert.ok(COMPONENT_EXPORTS.Button);
  assert.ok(WRAPPED_BASE_COMPONENTS.has("Dialog"));
  assert.equal(WRAPPED_BASE_COMPONENTS.has("Link"), false);
});

test("no-restyle flags appearance classes on components and allows layout classes", () => {
  const diags = expectRuleIds(
    `
import { Button, Card } from "nsh-neobrutalism";
export function Bad() {
  return (
    <Card class="bg-primary p-4 rounded-xl shadow-none border-2 w-80">
      <Button class="mt-2 w-full" label="OK" />
    </Card>
  );
}
`,
    ["nsh-neobrutalism/no-raw-tokens", "nsh-neobrutalism/no-restyle"],
  );
  const restyle = diags.find((d) => d.ruleId === "nsh-neobrutalism/no-restyle");
  assert.match(restyle.message, /bg-primary/);
  assert.match(restyle.message, /Available props on Card/);

  expectRuleIds(
    `
import { Button as BrutalButton, View } from "nsh-neobrutalism";
export function Good() {
  return <BrutalButton class="w-40 mt-2 self-end" variant="neutral" label="Save" />;
}
`,
    [],
  );
});

test("no-raw-tokens flags raw Tailwind palettes, blurred shadows, and off-system radii", () => {
  const diags = expectRuleIds(
    `
import { View } from "nsh";
export function Bad() {
  return <View class="bg-gray-100 text-blue-600 shadow-md rounded-lg p-4" />;
}
`,
    [
      "nsh-neobrutalism/no-raw-tokens",
      "nsh-neobrutalism/no-raw-tokens",
      "nsh-neobrutalism/no-raw-tokens",
      "nsh-neobrutalism/no-raw-tokens",
    ],
  );
  assert.match(diags[0].message, /bg-gray-100/);

  expectRuleIds(
    `
import { View } from "nsh";
export function Good() {
  return <View class="bg-secondary border-2 border-border rounded-(--radius) shadow-[4px_4px_0_0_var(--border)] p-4" />;
}
`,
    [],
  );
});

test("no-raw-base-import flags wrapped nsh/base primitives but allows unwrapped Link", () => {
  expectRuleIds(
    `import { Button, Dialog, Link } from "nsh/base";`,
    ["nsh-neobrutalism/no-raw-base-import"],
  );
  expectRuleIds(`import { Link } from "nsh/base";`, []);
});

test("icon-button-needs-label enforces accessibilityLabel on icon-only Buttons", () => {
  expectRuleIds(
    `
import { Icon } from "nsh-icon";
import { Plus } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism";
export function Bad() {
  return <Button size="icon"><Icon icon={Plus} /></Button>;
}
`,
    ["nsh-neobrutalism/icon-button-needs-label"],
  );

  expectRuleIds(
    `
import { Icon } from "nsh-icon";
import { Plus } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism";
export function BadChildOnly() {
  return <Button><Icon icon={Plus} /></Button>;
}
`,
    ["nsh-neobrutalism/icon-button-needs-label"],
  );

  expectRuleIds(
    `
import { Icon } from "nsh-icon";
import { Plus } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism";
export function Good() {
  return (
    <Button size="icon" accessibilityLabel="Add item">
      <Icon icon={Plus} />
    </Button>
  );
}
`,
    [],
  );
});

test("no-list-child-spacing flags direct child margins inside list/menu/group containers", () => {
  expectRuleIds(
    `
import { View } from "nsh";
import { DropdownMenuGroup } from "nsh-neobrutalism";
export function Bad() {
  return (
    <DropdownMenuGroup>
      <View class="mt-2" />
    </DropdownMenuGroup>
  );
}
`,
    ["nsh-neobrutalism/no-list-child-spacing"],
  );

  expectRuleIds(
    `
import { View } from "nsh";
import { DropdownMenuGroup } from "nsh-neobrutalism";
export function Good() {
  return (
    <DropdownMenuGroup class="gap-2">
      <View class="w-full" />
    </DropdownMenuGroup>
  );
}
`,
    [],
  );
});

test("no-classname-prop catches className in TSX", () => {
  expectRuleIds(
    `
import { View } from "nsh";
export function Bad() {
  return <View className="p-4" />;
}
`,
    ["nsh-neobrutalism/no-classname-prop"],
  );
});

test("no-nsh-pitfalls catches transition-all, order-*, row-start before row-span, Tooltip controls, and action Buttons in Close", () => {
  expectRuleIds(
    `
import { View } from "nsh";
import { AlertDialogCancel, Button, TooltipContent } from "nsh-neobrutalism";
export function Bad() {
  return (
    <View class="transition-all order-first row-start-1 row-span-2">
      <TooltipContent>
        <Button label="Inside tooltip" />
      </TooltipContent>
      <AlertDialogCancel>
        <Button label="Confirm" onPress={() => {}} />
      </AlertDialogCancel>
    </View>
  );
}
`,
    [
      "nsh-neobrutalism/no-nsh-pitfalls",
      "nsh-neobrutalism/no-nsh-pitfalls",
      "nsh-neobrutalism/no-nsh-pitfalls",
      "nsh-neobrutalism/no-nsh-pitfalls",
      "nsh-neobrutalism/no-nsh-pitfalls",
    ],
  );

  expectRuleIds(
    `
import { View } from "nsh";
import { AlertDialogAction, AlertDialogCancel, Button, TooltipContent } from "nsh-neobrutalism";
export function Good() {
  return (
    <View class="row-[1_/_3]">
      <TooltipContent>Helpful hint</TooltipContent>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction>Continue</AlertDialogAction>
    </View>
  );
}
`,
    [],
  );
});

test("oxlint-plugin AST visitors mirror scanner rules on ESTree nodes", () => {
  const baseReports = runPluginVisitor("no-raw-base-import", (v) => {
    v.ImportDeclaration({
      type: "ImportDeclaration",
      source: { type: "Literal", value: "nsh/base" },
      specifiers: [{ type: "ImportSpecifier", imported: { name: "Button" }, local: { name: "Button" } }],
    });
  });
  assert.equal(baseReports.length, 1);

  const restyleReports = runPluginVisitor("no-restyle", (v) => {
    v.ImportDeclaration({
      type: "ImportDeclaration",
      source: { type: "Literal", value: "nsh-neobrutalism" },
      specifiers: [{ type: "ImportSpecifier", imported: { name: "Badge" }, local: { name: "Badge" } }],
    });
    v.JSXOpeningElement({
      type: "JSXOpeningElement",
      name: { type: "JSXIdentifier", name: "Badge" },
      attributes: [
        {
          type: "JSXAttribute",
          name: { type: "JSXIdentifier", name: "class" },
          value: { type: "Literal", value: "bg-primary p-2 w-24" },
        },
      ],
    });
  });
  assert.equal(restyleReports.length, 1);
  assert.match(restyleReports[0].message, /Badge/);

  const rawReports = runPluginVisitor("no-raw-tokens", (v) => {
    v.JSXOpeningElement({
      type: "JSXOpeningElement",
      name: { type: "JSXIdentifier", name: "View" },
      attributes: [
        {
          type: "JSXAttribute",
          name: { type: "JSXIdentifier", name: "class" },
          value: { type: "Literal", value: "shadow-lg rounded-md" },
        },
      ],
    });
  });
  assert.equal(rawReports.length, 2);

  const iconReports = runPluginVisitor("icon-button-needs-label", (v) => {
    v.ImportDeclaration({
      type: "ImportDeclaration",
      source: { type: "Literal", value: "nsh-neobrutalism" },
      specifiers: [{ type: "ImportSpecifier", imported: { name: "Button" }, local: { name: "Button" } }],
    });
    v.JSXElement({
      type: "JSXElement",
      openingElement: {
        type: "JSXOpeningElement",
        name: { type: "JSXIdentifier", name: "Button" },
        attributes: [
          {
            type: "JSXAttribute",
            name: { type: "JSXIdentifier", name: "size" },
            value: { type: "Literal", value: "icon-sm" },
          },
        ],
      },
      children: [],
    });
  });
  assert.equal(iconReports.length, 1);
});

test("CLI exits non-zero on violations and 0 on clean files", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "nsh-neobrutalism-lint-"));
  try {
    const goodFile = path.join(tmpDir, "Good.tsx");
    fs.writeFileSync(
      goodFile,
      `import { Button } from "nsh-neobrutalism";\nexport const Good = () => <Button class="w-40" label="Go" />;\n`,
    );
    assert.equal(runCli([goodFile]), 0);

    const badFile = path.join(tmpDir, "Bad.tsx");
    fs.writeFileSync(
      badFile,
      `import { View } from "nsh";\nexport const Bad = () => <View class="bg-blue-500" />;\n`,
    );
    assert.equal(runCli([tmpDir]), 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
