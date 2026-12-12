import { COMPONENT_EXPORTS } from "./component-metadata.mjs";
import {
  evaluateBaseImport,
  evaluateClassNameProp,
  evaluateComponentRestyle,
  evaluateIconButtonNeedsLabel,
  evaluateListChildSpacing,
  evaluateNshPitfalls,
  evaluateRawTokens,
} from "./core.mjs";

function getAttrName(attr) {
  if (!attr || attr.type !== "JSXAttribute" || !attr.name) return null;
  return attr.name.type === "JSXIdentifier" ? attr.name.name : null;
}

function getAttr(openingElement, name) {
  return (openingElement.attributes || []).find((attr) => getAttrName(attr) === name) || null;
}

function getStaticStringAttr(openingElement, name) {
  const attr = getAttr(openingElement, name);
  if (!attr || !attr.value) return null;
  if (attr.value.type === "Literal" && typeof attr.value.value === "string") {
    return attr.value.value;
  }
  if (
    attr.value.type === "JSXExpressionContainer" &&
    attr.value.expression?.type === "Literal" &&
    typeof attr.value.expression.value === "string"
  ) {
    return attr.value.expression.value;
  }
  return null;
}

function getJsxTagName(nameNode) {
  if (!nameNode) return null;
  if (nameNode.type === "JSXIdentifier") return nameNode.name;
  return null;
}

function isNeobrutalismSpecifier(source) {
  return source === "nsh-neobrutalism" || source.startsWith("nsh-neobrutalism/");
}

const TRANSPARENT_JSX_PARENTS = new Set([
  "JSXExpressionContainer",
  "CallExpression",
  "ArrowFunctionExpression",
  "FunctionExpression",
  "ConditionalExpression",
  "LogicalExpression",
  "ReturnStatement",
  "BlockStatement",
  "ArrayExpression",
]);

function createProgramTracker(context) {
  const bindings = new Map();
  let importsNeobrutalism = false;

  return {
    recordImport(node) {
      if (node.importKind === "type") return;
      const source = node.source?.value;
      if (typeof source !== "string") return;
      if (isNeobrutalismSpecifier(source)) {
        importsNeobrutalism = true;
        for (const spec of node.specifiers || []) {
          if (
            spec.type === "ImportSpecifier" &&
            spec.importKind !== "type" &&
            spec.imported &&
            spec.local
          ) {
            const importedName = spec.imported.name || spec.imported.value;
            if (COMPONENT_EXPORTS[importedName]) {
              bindings.set(spec.local.name, importedName);
            }
          }
        }
      }
    },
    resolveCanonical(localName) {
      if (!localName || !importsNeobrutalism) return null;
      return bindings.get(localName) || null;
    },
    resolveParentCanonical(node) {
      let cur = node.parent;
      while (cur) {
        if (cur.type === "JSXElement") {
          const tag = getJsxTagName(cur.openingElement?.name);
          return this.resolveCanonical(tag);
        }
        if (TRANSPARENT_JSX_PARENTS.has(cur.type)) {
          cur = cur.parent;
          continue;
        }
        break;
      }
      return null;
    },
    collectAncestors(node) {
      const ancestors = [];
      let cur = node.parent;
      while (cur) {
        if (cur.type === "JSXElement") {
          const tag = getJsxTagName(cur.openingElement?.name);
          const canonical = this.resolveCanonical(tag);
          if (canonical) ancestors.unshift(canonical);
          else if (tag) ancestors.unshift(tag);
        }
        cur = cur.parent;
      }
      return ancestors;
    },
    reportList(targetNode, diagnostics) {
      for (const d of diagnostics) {
        context.report({ node: targetNode, message: d.message });
      }
    },
  };
}

function makeRule(description, createVisitor) {
  return {
    meta: {
      type: "problem",
      docs: { description },
      schema: [],
    },
    create(context) {
      const tracker = createProgramTracker(context);
      return createVisitor(context, tracker);
    },
  };
}

const plugin = {
  meta: {
    name: "nsh-neobrutalism",
  },
  rules: {
    "no-raw-base-import": makeRule(
      "Disallow importing wrapped components directly from nsh/base.",
      (_context, tracker) => ({
        ImportDeclaration(node) {
          if (node.importKind === "type") return;
          const source = node.source?.value;
          if (typeof source !== "string") return;
          const names = (node.specifiers || [])
            .filter(
              (s) =>
                s.type === "ImportSpecifier" &&
                s.importKind !== "type" &&
                s.imported,
            )
            .map((s) => s.imported.name || s.imported.value);
          tracker.reportList(node, evaluateBaseImport(source, names));
        },
      }),
    ),

    "no-classname-prop": makeRule(
      "Enforce NSH `class` prop instead of React `className`.",
      (_context, tracker) => ({
        JSXOpeningElement(node) {
          const attr = getAttr(node, "className");
          if (attr) {
            tracker.reportList(attr, evaluateClassNameProp(true));
          }
        },
      }),
    ),

    "no-restyle": makeRule(
      "Disallow non-layout appearance utilities in `nsh-neobrutalism` component `class` props.",
      (_context, tracker) => ({
        ImportDeclaration(node) {
          tracker.recordImport(node);
        },
        JSXOpeningElement(node) {
          const localName = getJsxTagName(node.name);
          const canonical = tracker.resolveCanonical(localName);
          if (!canonical) return;
          const classString = getStaticStringAttr(node, "class");
          if (classString) {
            const attr = getAttr(node, "class") || node;
            tracker.reportList(attr, evaluateComponentRestyle(canonical, classString));
          }
        },
      }),
    ),

    "no-raw-tokens": makeRule(
      "Disallow raw Tailwind color palettes, blurred shadows, and off-system radii.",
      (_context, tracker) => ({
        JSXOpeningElement(node) {
          const classString = getStaticStringAttr(node, "class");
          if (classString) {
            const attr = getAttr(node, "class") || node;
            tracker.reportList(attr, evaluateRawTokens(classString));
          }
        },
      }),
    ),

    "icon-button-needs-label": makeRule(
      "Require `accessibilityLabel` or `aria-label` on icon-only Buttons.",
      (_context, tracker) => ({
        ImportDeclaration(node) {
          tracker.recordImport(node);
        },
        JSXElement(node) {
          const opening = node.openingElement;
          const localName = getJsxTagName(opening?.name);
          const canonical = tracker.resolveCanonical(localName);
          if (canonical !== "Button") return;

          const children = node.children || [];
          const hasNonWhitespaceTextChild = children.some(
            (c) => c.type === "JSXText" && c.value.trim().length > 0,
          );
          const hasExpressionChild = children.some(
            (c) =>
              c.type === "JSXExpressionContainer" &&
              c.expression &&
              c.expression.type !== "JSXEmptyExpression",
          );
          const elementChildren = children.filter((c) => c.type === "JSXElement");
          const hasIconChild = elementChildren.some(
            (c) => getJsxTagName(c.openingElement?.name) === "Icon",
          );
          const hasNonIconElementChild =
            hasExpressionChild ||
            elementChildren.some((c) => getJsxTagName(c.openingElement?.name) !== "Icon");

          const diags = evaluateIconButtonNeedsLabel(canonical, {
            hasAccessibilityLabel: Boolean(
              getAttr(opening, "accessibilityLabel") || getAttr(opening, "aria-label"),
            ),
            hasLabelProp: Boolean(getAttr(opening, "label")),
            sizeValue: getStaticStringAttr(opening, "size"),
            hasNonWhitespaceTextChild,
            hasIconChild,
            hasNonIconElementChild,
          });
          tracker.reportList(opening, diags);
        },
      }),
    ),

    "no-list-child-spacing": makeRule(
      "Disallow child margin utilities inside list, menu, group, or radio containers.",
      (_context, tracker) => ({
        ImportDeclaration(node) {
          tracker.recordImport(node);
        },
        JSXElement(node) {
          const parentCanonical = tracker.resolveParentCanonical(node);
          if (!parentCanonical) return;
          const opening = node.openingElement;
          const classString = getStaticStringAttr(opening, "class");
          if (classString) {
            const attr = getAttr(opening, "class") || opening;
            tracker.reportList(attr, evaluateListChildSpacing(parentCanonical, classString));
          }
        },
      }),
    ),

    "no-nsh-pitfalls": makeRule(
      "Catch NSH 0.9 layout/transition pitfalls and accessible overlay composition bugs.",
      (_context, tracker) => ({
        ImportDeclaration(node) {
          tracker.recordImport(node);
        },
        JSXElement(node) {
          const opening = node.openingElement;
          const localName = getJsxTagName(opening?.name);
          const canonical = tracker.resolveCanonical(localName);
          const classString = getStaticStringAttr(opening, "class");
          const ancestors = tracker.collectAncestors(node);
          const diags = evaluateNshPitfalls({
            canonicalName: canonical,
            localName,
            classString,
            ancestorCanonicals: ancestors,
            attrs: {
              hasOnPress: Boolean(getAttr(opening, "onPress")),
              hasLoading: Boolean(getAttr(opening, "loading")),
              typeValue: getStaticStringAttr(opening, "type"),
            },
          });
          tracker.reportList(opening, diags);
        },
      }),
    ),
  },
};

export default plugin;
