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

function buildLineStarts(source) {
  const starts = [0];
  for (let i = 0; i < source.length; i++) {
    if (source.charCodeAt(i) === 10) starts.push(i + 1);
  }
  return starts;
}

function posFromOffset(lineStarts, offset) {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lineStarts[mid] <= offset) lo = mid + 1;
    else hi = mid - 1;
  }
  const line = hi + 1;
  const column = offset - lineStarts[hi] + 1;
  return { line, column };
}

function skipString(src, i, quote) {
  i++;
  while (i < src.length) {
    if (src[i] === "\\") {
      i += 2;
      continue;
    }
    if (src[i] === quote) return i + 1;
    i++;
  }
  return i;
}

function skipTemplateLiteral(src, i) {
  i++;
  while (i < src.length) {
    if (src[i] === "\\") {
      i += 2;
      continue;
    }
    if (src[i] === "`") return i + 1;
    if (src[i] === "$" && src[i + 1] === "{") {
      i = skipBraced(src, i + 1);
      continue;
    }
    i++;
  }
  return i;
}

function skipBraced(src, i) {
  let depth = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "{") {
      depth++;
      i++;
    } else if (ch === "}") {
      depth--;
      i++;
      if (depth === 0) return i;
    } else if (ch === '"' || ch === "'") {
      i = skipString(src, i, ch);
    } else if (ch === "`") {
      i = skipTemplateLiteral(src, i);
    } else if (ch === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i + 2);
      i = nl === -1 ? src.length : nl + 1;
    } else if (ch === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end === -1 ? src.length : end + 2;
    } else {
      i++;
    }
  }
  return i;
}

function unquoteLiteral(raw) {
  if (raw.length < 2) return null;
  const q = raw[0];
  if ((q !== '"' && q !== "'") || raw[raw.length - 1] !== q) return null;
  return raw
    .slice(1, -1)
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\(["'\\])/g, "$1");
}

function parseImports(src, lineStarts) {
  const bindings = new Map();
  const diagnostics = [];
  const importRe =
    /import\s+(?:type\s+)?(?:\{([^}]*)\}|([A-Za-z_$][\w$]*)\s*,\s*\{([^}]*)\}|([A-Za-z_$][\w$]*))\s+from\s*["']([^"']+)["']\s*;?/g;

  for (const match of src.matchAll(importRe)) {
    const namedBlock = match[1] ?? match[3];
    const source = match[5];
    if (!namedBlock) continue;

    const importedNames = [];
    for (const part of namedBlock.split(",")) {
      const cleaned = part.trim();
      if (!cleaned || cleaned.startsWith("type ")) continue;
      const aliasMatch = cleaned.match(/^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/);
      if (!aliasMatch) continue;
      const imported = aliasMatch[1];
      const local = aliasMatch[2] || imported;
      importedNames.push({ imported, local });
    }

    if (source === "nsh/base") {
      const pos = posFromOffset(lineStarts, match.index ?? 0);
      for (const d of evaluateBaseImport(
        source,
        importedNames.map((x) => x.imported),
      )) {
        diagnostics.push({ ...d, ...pos });
      }
    } else if (source === "nsh-neobrutalism" || source.startsWith("nsh-neobrutalism/")) {
      for (const { imported, local } of importedNames) {
        if (COMPONENT_EXPORTS[imported]) {
          bindings.set(local, imported);
        }
      }
    }
  }

  return { bindings, diagnostics };
}

function tryParseOpeningTag(src, ltIndex) {
  let i = ltIndex + 1;
  const nameMatch = src.slice(i).match(/^[A-Za-z_$][\w$.]*/);
  if (!nameMatch) return null;
  const tagName = nameMatch[0];
  i += tagName.length;

  const afterName = src[i];
  if (afterName && !/[\s/>]/.test(afterName)) return null;

  const attrs = new Map();
  let attrOrder = [];

  while (i < src.length) {
    while (i < src.length && /\s/.test(src[i])) i++;
    if (i >= src.length) return null;

    if (src[i] === "/" && src[i + 1] === ">") {
      return { tagName, attrs, attrOrder, selfClosing: true, endIndex: i + 2 };
    }
    if (src[i] === ">") {
      return { tagName, attrs, attrOrder, selfClosing: false, endIndex: i + 1 };
    }
    if (src[i] === "{") {
      const next = skipBraced(src, i);
      if (next <= i) return null;
      i = next;
      continue;
    }

    if (src[i] === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i + 2);
      i = nl === -1 ? src.length : nl + 1;
      continue;
    }
    if (src[i] === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end === -1 ? src.length : end + 2;
      continue;
    }

    const attrMatch = src.slice(i).match(/^[A-Za-z_:$-][\w.:$-]*/);
    if (!attrMatch) return null;
    const attrName = attrMatch[0];
    const attrOffset = i;
    i += attrName.length;

    while (i < src.length && /\s/.test(src[i])) i++;
    if (src[i] === "=") {
      i++;
      while (i < src.length && /\s/.test(src[i])) i++;
      if (src[i] === '"' || src[i] === "'") {
        const end = skipString(src, i, src[i]);
        const value = unquoteLiteral(src.slice(i, end));
        attrs.set(attrName, { kind: "string", value, offset: attrOffset });
        i = end;
      } else if (src[i] === "{") {
        const end = skipBraced(src, i);
        const inner = src.slice(i + 1, end - 1).trim();
        const lit = unquoteLiteral(inner);
        attrs.set(
          attrName,
          lit !== null
            ? { kind: "string", value: lit, offset: attrOffset }
            : { kind: "expr", raw: inner, offset: attrOffset },
        );
        i = end;
      } else {
        return null;
      }
    } else {
      attrs.set(attrName, { kind: "bool", value: true, offset: attrOffset });
    }
    attrOrder.push(attrName);
  }

  return null;
}

function tryParseClosingTag(src, ltIndex) {
  if (src[ltIndex + 1] !== "/") return null;
  const m = src.slice(ltIndex + 2).match(/^([A-Za-z_$][\w$.]*)\s*>/);
  if (!m) return null;
  return { tagName: m[1], endIndex: ltIndex + 2 + m[0].length };
}

function finalizeElement(node, bindings, stack, lineStarts, diagnostics) {
  const { tagName, attrs, offset, hasNonWhitespaceTextChild, hasIconChild, hasNonIconElementChild } =
    node;
  const canonicalName = bindings.get(tagName) || null;
  const elemPos = posFromOffset(lineStarts, offset);

  const classNameAttr = attrs.get("className");
  if (classNameAttr) {
    const pos = posFromOffset(lineStarts, classNameAttr.offset);
    for (const d of evaluateClassNameProp(true)) {
      diagnostics.push({ ...d, ...pos });
    }
  }

  const classAttr = attrs.get("class");
  const classString = classAttr?.kind === "string" ? classAttr.value : null;
  const classPos = classAttr ? posFromOffset(lineStarts, classAttr.offset) : elemPos;

  if (canonicalName && classString) {
    for (const d of evaluateComponentRestyle(canonicalName, classString)) {
      diagnostics.push({ ...d, ...classPos });
    }
  }

  if (classString) {
    for (const d of evaluateRawTokens(classString)) {
      diagnostics.push({ ...d, ...classPos });
    }
  }

  if (canonicalName === "Button") {
    const sizeAttr = attrs.get("size");
    const diags = evaluateIconButtonNeedsLabel(canonicalName, {
      hasAccessibilityLabel: attrs.has("accessibilityLabel") || attrs.has("aria-label"),
      hasLabelProp: attrs.has("label"),
      sizeValue: sizeAttr?.kind === "string" ? sizeAttr.value : null,
      hasNonWhitespaceTextChild,
      hasIconChild,
      hasNonIconElementChild,
    });
    for (const d of diags) {
      diagnostics.push({ ...d, ...elemPos });
    }
  }

  const parentCanonical =
    stack.length > 0 ? bindings.get(stack[stack.length - 1].tagName) || null : null;
  if (parentCanonical && classString) {
    for (const d of evaluateListChildSpacing(parentCanonical, classString)) {
      diagnostics.push({ ...d, ...classPos });
    }
  }

  const ancestorCanonicals = stack.map((item) => bindings.get(item.tagName) || item.tagName);
  const typeAttr = attrs.get("type");
  const pitfallDiags = evaluateNshPitfalls({
    canonicalName,
    localName: tagName,
    classString,
    ancestorCanonicals,
    attrs: {
      hasOnPress: attrs.has("onPress"),
      hasLoading: attrs.has("loading"),
      typeValue: typeAttr?.kind === "string" ? typeAttr.value : null,
    },
  });
  for (const d of pitfallDiags) {
    diagnostics.push({ ...d, ...elemPos });
  }
}

/** Scan a single TSX source string and return all `nsh-neobrutalism` lint diagnostics. */
export function scanTsxSource(source) {
  const lineStarts = buildLineStarts(source);
  const { bindings, diagnostics } = parseImports(source, lineStarts);
  const stack = [];

  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    const inJsxText = stack.length > 0;

    if (!inJsxText) {
      if (ch === '"' || ch === "'") {
        i = skipString(source, i, ch);
        continue;
      }
      if (ch === "`") {
        i = skipTemplateLiteral(source, i);
        continue;
      }
    } else if (ch === "{") {
      const inner = source.slice(i + 1).trimStart();
      if (!inner.startsWith("/*")) {
        const parent = stack[stack.length - 1];
        parent.hasNonIconElementChild = true;
      }
      // Scan inside JSX expression containers too (e.g. `.map(() => <Button ... />)`)
      const end = skipBraced(source, i);
      const exprSlice = source.slice(i + 1, end - 1);
      if (exprSlice.includes("<")) {
        const subLineStarts = lineStarts;
        scanExpressionSlice(source, i + 1, end - 1, bindings, stack, subLineStarts, diagnostics);
      }
      i = end;
      continue;
    }

    if (!inJsxText && ch === "/" && source[i + 1] === "/") {
      const nl = source.indexOf("\n", i + 2);
      i = nl === -1 ? source.length : nl + 1;
      continue;
    }
    if (!inJsxText && ch === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      i = end === -1 ? source.length : end + 2;
      continue;
    }

    if (ch === "<") {
      if (source.startsWith("<>", i)) {
        stack.push({
          tagName: "",
          attrs: new Map(),
          offset: i,
          hasNonWhitespaceTextChild: false,
          hasIconChild: false,
          hasNonIconElementChild: false,
        });
        i += 2;
        continue;
      }
      if (source.startsWith("</>", i)) {
        if (stack.length > 0 && stack[stack.length - 1].tagName === "") stack.pop();
        i += 3;
        continue;
      }

      const closing = tryParseClosingTag(source, i);
      if (closing) {
        for (let k = stack.length - 1; k >= 0; k--) {
          if (stack[k].tagName === closing.tagName) {
            while (stack.length > k) {
              const popped = stack.pop();
              finalizeElement(popped, bindings, stack, lineStarts, diagnostics);
            }
            break;
          }
        }
        i = closing.endIndex;
        continue;
      }

      const prevNonSpace = (() => {
        let p = i - 1;
        while (p >= 0 && /\s/.test(source[p])) p--;
        return p >= 0 ? source[p] : "";
      })();
      const prevChar = i > 0 ? source[i - 1] : "";
      const canStartJsx =
        inJsxText || (!/[A-Za-z0-9_$)\]]/.test(prevChar) && prevNonSpace !== "function");

      if (canStartJsx) {
        const opening = tryParseOpeningTag(source, i);
        if (opening) {
          if (stack.length > 0) {
            const parent = stack[stack.length - 1];
            if (opening.tagName === "Icon") parent.hasIconChild = true;
            else parent.hasNonIconElementChild = true;
          }
          const node = {
            tagName: opening.tagName,
            attrs: opening.attrs,
            offset: i,
            hasNonWhitespaceTextChild: false,
            hasIconChild: false,
            hasNonIconElementChild: false,
          };
          if (opening.selfClosing) {
            finalizeElement(node, bindings, stack, lineStarts, diagnostics);
          } else {
            stack.push(node);
          }
          i = opening.endIndex;
          continue;
        }
      }
    }

    if (inJsxText && !/\s/.test(ch)) {
      stack[stack.length - 1].hasNonWhitespaceTextChild = true;
    }
    i++;
  }

  diagnostics.sort((a, b) => a.line - b.line || a.column - b.column || a.ruleId.localeCompare(b.ruleId));
  return diagnostics;
}

function scanExpressionSlice(source, start, end, bindings, outerStack, lineStarts, diagnostics) {
  const localStack = [...outerStack];
  const baseDepth = outerStack.length;
  let i = start;
  while (i < end) {
    const ch = source[i];
    const inJsxText = localStack.length > baseDepth;

    if (!inJsxText) {
      if (ch === '"' || ch === "'") {
        i = skipString(source, i, ch);
        continue;
      }
      if (ch === "`") {
        i = skipTemplateLiteral(source, i);
        continue;
      }
      if (ch === "/" && source[i + 1] === "/") {
        const nl = source.indexOf("\n", i + 2);
        i = nl === -1 || nl >= end ? end : nl + 1;
        continue;
      }
      if (ch === "/" && source[i + 1] === "*") {
        const cend = source.indexOf("*/", i + 2);
        i = cend === -1 || cend >= end ? end : cend + 2;
        continue;
      }
    } else if (ch === "{") {
      const inner = source.slice(i + 1).trimStart();
      if (!inner.startsWith("/*")) {
        localStack[localStack.length - 1].hasNonIconElementChild = true;
      }
      const bend = skipBraced(source, i);
      if (source.slice(i + 1, bend - 1).includes("<")) {
        scanExpressionSlice(source, i + 1, Math.min(end, bend - 1), bindings, localStack, lineStarts, diagnostics);
      }
      i = bend;
      continue;
    }

    if (ch === "<") {
      if (source.startsWith("<>", i)) {
        localStack.push({
          tagName: "",
          attrs: new Map(),
          offset: i,
          hasNonWhitespaceTextChild: false,
          hasIconChild: false,
          hasNonIconElementChild: false,
        });
        i += 2;
        continue;
      }
      if (source.startsWith("</>", i)) {
        if (localStack.length > baseDepth && localStack[localStack.length - 1].tagName === "") {
          localStack.pop();
        }
        i += 3;
        continue;
      }
      const closing = tryParseClosingTag(source, i);
      if (closing) {
        for (let k = localStack.length - 1; k >= baseDepth; k--) {
          if (localStack[k].tagName === closing.tagName) {
            while (localStack.length > k) {
              const popped = localStack.pop();
              finalizeElement(popped, bindings, localStack, lineStarts, diagnostics);
            }
            break;
          }
        }
        i = closing.endIndex;
        continue;
      }
      const prevChar = i > start ? source[i - 1] : "";
      const canStartJsx = inJsxText || !/[A-Za-z0-9_$)\]]/.test(prevChar);
      if (canStartJsx) {
        const opening = tryParseOpeningTag(source, i);
        if (opening && opening.endIndex <= end) {
          if (localStack.length > baseDepth) {
            const parent = localStack[localStack.length - 1];
            if (opening.tagName === "Icon") parent.hasIconChild = true;
            else parent.hasNonIconElementChild = true;
          }
          const node = {
            tagName: opening.tagName,
            attrs: opening.attrs,
            offset: i,
            hasNonWhitespaceTextChild: false,
            hasIconChild: false,
            hasNonIconElementChild: false,
          };
          if (opening.selfClosing) {
            finalizeElement(node, bindings, localStack, lineStarts, diagnostics);
          } else {
            localStack.push(node);
          }
          i = opening.endIndex;
          continue;
        }
      }
    }

    if (inJsxText && !/\s/.test(ch)) {
      localStack[localStack.length - 1].hasNonWhitespaceTextChild = true;
    }
    i++;
  }
}
