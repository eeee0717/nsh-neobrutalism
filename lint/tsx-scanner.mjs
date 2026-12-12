import { splitClasses } from "./class-classifier.mjs";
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

const IDENT_RE = /[A-Za-z_$][\w$.]*/y;
const ATTR_NAME_RE = /[A-Za-z_:$-][\w.:$-]*/y;
const IMPORT_STMT_RE =
  /import\s+(?:(type)\s+)?(?:\{([^}]*)\}|([A-Za-z_$][\w$]*)\s*,\s*\{([^}]*)\}|([A-Za-z_$][\w$]*))\s+from\s*["']([^"']+)["']\s*;?/y;

function isWsCode(code) {
  return code === 32 || (code >= 9 && code <= 13);
}

function isIdentCharCode(code) {
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    (code >= 48 && code <= 57) ||
    code === 95 ||
    code === 36
  );
}

function buildLineStarts(source) {
  const starts = [0];
  for (let i = 0; i < source.length; i += 1) {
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
  return { line: hi + 1, column: offset - lineStarts[hi] + 1 };
}

function skipString(src, i, quote, limit = src.length) {
  const qCode = quote.charCodeAt(0);
  i += 1;
  while (i < limit) {
    const code = src.charCodeAt(i);
    if (code === 92) {
      i += 2;
      continue;
    }
    if (code === qCode) return i + 1;
    i += 1;
  }
  return limit;
}

function skipTemplateLiteral(src, i, limit = src.length) {
  i += 1;
  while (i < limit) {
    const code = src.charCodeAt(i);
    if (code === 92) {
      i += 2;
      continue;
    }
    if (code === 96) return i + 1;
    if (code === 36 && src.charCodeAt(i + 1) === 123) {
      i = skipBraced(src, i + 1, limit);
      continue;
    }
    i += 1;
  }
  return limit;
}

function skipLineComment(src, i, limit = src.length) {
  const nl = src.indexOf("\n", i + 2);
  return nl === -1 || nl >= limit ? limit : nl + 1;
}

function skipBlockComment(src, i, limit = src.length) {
  const end = src.indexOf("*/", i + 2);
  return end === -1 || end + 2 > limit ? limit : end + 2;
}

function skipRegexLiteral(src, i, limit = src.length) {
  let inClass = false;
  i += 1;
  while (i < limit) {
    const code = src.charCodeAt(i);
    if (code === 92) {
      i += 2;
      continue;
    }
    if (code === 91) {
      inClass = true;
    } else if (code === 93) {
      inClass = false;
    } else if (!inClass && code === 47) {
      i += 1;
      while (i < limit && isIdentCharCode(src.charCodeAt(i))) i += 1;
      return i;
    } else if (code === 10 || code === 13) {
      return i;
    }
    i += 1;
  }
  return limit;
}

function canSlashStartRegex(src, slashIdx, floor) {
  let p = slashIdx - 1;
  while (p >= floor && isWsCode(src.charCodeAt(p))) p -= 1;
  if (p < floor) return true;
  const code = src.charCodeAt(p);
  if (code === 41 || code === 93 || code === 125) return false;
  if (isIdentCharCode(code)) {
    let start = p;
    while (start > floor && isIdentCharCode(src.charCodeAt(start - 1))) start -= 1;
    const word = src.slice(start, p + 1);
    return (
      word === "return" ||
      word === "typeof" ||
      word === "void" ||
      word === "delete" ||
      word === "throw" ||
      word === "case" ||
      word === "else" ||
      word === "yield" ||
      word === "await" ||
      word === "new" ||
      word === "in" ||
      word === "of" ||
      word === "export" ||
      word === "default"
    );
  }
  return true;
}

function skipBraced(src, i, limit = src.length) {
  let depth = 0;
  while (i < limit) {
    const code = src.charCodeAt(i);
    if (code === 123) {
      depth += 1;
      i += 1;
    } else if (code === 125) {
      depth -= 1;
      i += 1;
      if (depth === 0) return i;
    } else if (code === 34 || code === 39) {
      i = skipString(src, i, code === 34 ? '"' : "'", limit);
    } else if (code === 96) {
      i = skipTemplateLiteral(src, i, limit);
    } else if (code === 47) {
      const next = src.charCodeAt(i + 1);
      if (next === 47) i = skipLineComment(src, i, limit);
      else if (next === 42) i = skipBlockComment(src, i, limit);
      else i += 1;
    } else {
      i += 1;
    }
  }
  return limit;
}

function skipTypeArgs(src, i, limit) {
  if (src.charCodeAt(i) !== 60) return i;
  let depth = 1;
  let p = i + 1;
  while (p < limit && depth > 0) {
    const code = src.charCodeAt(p);
    if (code === 60) depth += 1;
    else if (code === 62) {
      if (p > i + 1 && src.charCodeAt(p - 1) === 61) {
        // Ignore `=>` inside type arguments such as `() => void`.
      } else {
        depth -= 1;
      }
    } else if (code === 34 || code === 39) {
      p = skipString(src, p, code === 34 ? '"' : "'", limit);
      continue;
    } else if (code === 96) {
      p = skipTemplateLiteral(src, p, limit);
      continue;
    } else if (code === 59) {
      return i;
    }
    p += 1;
  }
  return depth === 0 ? p : i;
}

function unquoteLiteral(raw) {
  if (raw.length < 2) return null;
  const q = raw[0];
  if ((q !== '"' && q !== "'") || raw[raw.length - 1] !== q) return null;
  const inner = raw.slice(1, -1);
  if (!inner.includes("\\")) return inner;
  return inner
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\(["'\\])/g, "$1");
}

function hasNonCommentContentInBrace(src, openBraceIdx, closeBraceIdx) {
  let i = openBraceIdx + 1;
  const limit = closeBraceIdx - 1;
  while (i < limit) {
    const code = src.charCodeAt(i);
    if (isWsCode(code)) {
      i += 1;
    } else if (code === 47 && src.charCodeAt(i + 1) === 42) {
      i = skipBlockComment(src, i, limit);
    } else if (code === 47 && src.charCodeAt(i + 1) === 47) {
      i = skipLineComment(src, i, limit);
    } else {
      return true;
    }
  }
  return false;
}

function parseImports(src, lineStarts) {
  const bindings = new Map();
  const diagnostics = [];
  const len = src.length;
  let i = 0;

  while (i < len) {
    const code = src.charCodeAt(i);
    if (code === 34 || code === 39) {
      i = skipString(src, i, code === 34 ? '"' : "'", len);
      continue;
    }
    if (code === 96) {
      i = skipTemplateLiteral(src, i, len);
      continue;
    }
    if (code === 47) {
      const next = src.charCodeAt(i + 1);
      if (next === 47) {
        i = skipLineComment(src, i, len);
        continue;
      }
      if (next === 42) {
        i = skipBlockComment(src, i, len);
        continue;
      }
      if (canSlashStartRegex(src, i, 0)) {
        i = skipRegexLiteral(src, i, len);
        continue;
      }
    }
    if (
      code === 105 && // 'i'
      src.startsWith("import", i) &&
      (i === 0 || !isIdentCharCode(src.charCodeAt(i - 1))) &&
      i + 6 < len &&
      (isWsCode(src.charCodeAt(i + 6)) || src.charCodeAt(i + 6) === 123)
    ) {
      IMPORT_STMT_RE.lastIndex = i;
      const match = IMPORT_STMT_RE.exec(src);
      if (match) {
        const isTypeOnlyImport = Boolean(match[1]);
        const namedBlock = match[2] ?? match[4];
        const source = match[6];
        const matchStart = match.index;
        i = IMPORT_STMT_RE.lastIndex;

        if (!isTypeOnlyImport && namedBlock) {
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
            const pos = posFromOffset(lineStarts, matchStart);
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
        continue;
      }
    }
    i += 1;
  }

  return { bindings, diagnostics };
}

function tryParseOpeningTag(src, ltIndex, limit) {
  let i = ltIndex + 1;
  IDENT_RE.lastIndex = i;
  const nameMatch = IDENT_RE.exec(src);
  if (!nameMatch || IDENT_RE.lastIndex > limit) return null;
  const tagName = nameMatch[0];
  i = IDENT_RE.lastIndex;

  if (src.charCodeAt(i) === 60) {
    const afterTypeArgs = skipTypeArgs(src, i, limit);
    if (afterTypeArgs === i) return null;
    i = afterTypeArgs;
  }

  const afterCode = i < limit ? src.charCodeAt(i) : 0;
  if (afterCode && !isWsCode(afterCode) && afterCode !== 47 && afterCode !== 62) {
    return null;
  }

  const attrs = new Map();

  while (i < limit) {
    while (i < limit && isWsCode(src.charCodeAt(i))) i += 1;
    if (i >= limit) return null;

    const code = src.charCodeAt(i);
    if (code === 47 && i + 1 < limit && src.charCodeAt(i + 1) === 62) {
      return { tagName, attrs, selfClosing: true, endIndex: i + 2 };
    }
    if (code === 62) {
      if (attrs.get("extends")?.kind === "bool") {
        return null;
      }
      return { tagName, attrs, selfClosing: false, endIndex: i + 1 };
    }
    if (code === 123) {
      const next = skipBraced(src, i, limit);
      if (next <= i) return null;
      i = next;
      continue;
    }
    if (code === 47 && i + 1 < limit) {
      const next = src.charCodeAt(i + 1);
      if (next === 47) {
        i = skipLineComment(src, i, limit);
        continue;
      }
      if (next === 42) {
        i = skipBlockComment(src, i, limit);
        continue;
      }
    }

    ATTR_NAME_RE.lastIndex = i;
    const attrMatch = ATTR_NAME_RE.exec(src);
    if (!attrMatch || ATTR_NAME_RE.lastIndex > limit) return null;
    const attrName = attrMatch[0];
    const attrOffset = i;
    i = ATTR_NAME_RE.lastIndex;

    while (i < limit && isWsCode(src.charCodeAt(i))) i += 1;
    if (i < limit && src.charCodeAt(i) === 61) {
      i += 1;
      while (i < limit && isWsCode(src.charCodeAt(i))) i += 1;
      if (i >= limit) return null;
      const valCode = src.charCodeAt(i);
      if (valCode === 34 || valCode === 39) {
        const end = skipString(src, i, valCode === 34 ? '"' : "'", limit);
        const value = unquoteLiteral(src.slice(i, end));
        attrs.set(attrName, { kind: "string", value, offset: attrOffset });
        i = end;
      } else if (valCode === 123) {
        const end = skipBraced(src, i, limit);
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
  }

  return null;
}

function tryParseClosingTag(src, ltIndex, limit) {
  if (ltIndex + 2 >= limit || src.charCodeAt(ltIndex + 1) !== 47) return null;
  IDENT_RE.lastIndex = ltIndex + 2;
  const m = IDENT_RE.exec(src);
  if (!m || IDENT_RE.lastIndex >= limit) return null;
  let i = IDENT_RE.lastIndex;
  while (i < limit && isWsCode(src.charCodeAt(i))) i += 1;
  if (i >= limit || src.charCodeAt(i) !== 62) return null;
  return { tagName: m[0], endIndex: i + 1 };
}

function prevWordEquals(src, beforeIdx, floor) {
  let p = beforeIdx;
  while (p >= floor && isWsCode(src.charCodeAt(p))) p -= 1;
  if (p < floor || !isIdentCharCode(src.charCodeAt(p))) return "";
  let s = p;
  while (s > floor && isIdentCharCode(src.charCodeAt(s - 1))) s -= 1;
  return src.slice(s, p + 1);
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
  const tokens = classString ? splitClasses(classString) : null;

  if (canonicalName && classString) {
    for (const d of evaluateComponentRestyle(canonicalName, classString, tokens)) {
      diagnostics.push({ ...d, ...classPos });
    }
  }

  if (classString) {
    for (const d of evaluateRawTokens(classString, tokens)) {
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
    for (const d of evaluateListChildSpacing(parentCanonical, classString, tokens)) {
      diagnostics.push({ ...d, ...classPos });
    }
  }

  const ancestorCanonicals = stack.map((item) => bindings.get(item.tagName) || item.tagName);
  const typeAttr = attrs.get("type");
  const pitfallDiags = evaluateNshPitfalls({
    canonicalName,
    localName: tagName,
    classString,
    tokens: tokens ?? undefined,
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

function scanRange(source, start, end, bindings, stack, baseDepth, lineStarts, diagnostics) {
  let i = start;
  while (i < end) {
    const code = source.charCodeAt(i);
    const inJsxText = stack.length > baseDepth;

    if (!inJsxText) {
      if (code === 34 || code === 39) {
        i = skipString(source, i, code === 34 ? '"' : "'", end);
        continue;
      }
      if (code === 96) {
        i = skipTemplateLiteral(source, i, end);
        continue;
      }
      if (code === 47) {
        const next = source.charCodeAt(i + 1);
        if (next === 47) {
          i = skipLineComment(source, i, end);
          continue;
        }
        if (next === 42) {
          i = skipBlockComment(source, i, end);
          continue;
        }
        if (canSlashStartRegex(source, i, start)) {
          i = skipRegexLiteral(source, i, end);
          continue;
        }
      }
    } else if (code === 123) {
      const bend = skipBraced(source, i, end);
      if (hasNonCommentContentInBrace(source, i, bend)) {
        stack[stack.length - 1].hasNonIconElementChild = true;
      }
      const nextLt = source.indexOf("<", i + 1);
      if (nextLt !== -1 && nextLt < bend - 1) {
        const localStack = [...stack];
        scanRange(source, i + 1, Math.min(end, bend - 1), bindings, localStack, stack.length, lineStarts, diagnostics);
      }
      i = bend;
      continue;
    }

    if (code === 60) {
      if (i + 1 < end && source.charCodeAt(i + 1) === 62) {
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
      if (i + 2 < end && source.charCodeAt(i + 1) === 47 && source.charCodeAt(i + 2) === 62) {
        if (stack.length > baseDepth && stack[stack.length - 1].tagName === "") stack.pop();
        i += 3;
        continue;
      }

      const closing = tryParseClosingTag(source, i, end);
      if (closing) {
        for (let k = stack.length - 1; k >= baseDepth; k -= 1) {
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

      const prevCode = i > start ? source.charCodeAt(i - 1) : 0;
      const canStartJsx =
        inJsxText ||
        (!isIdentCharCode(prevCode) &&
          prevCode !== 41 &&
          prevCode !== 93 &&
          prevWordEquals(source, i - 1, start) !== "function");

      if (canStartJsx) {
        const opening = tryParseOpeningTag(source, i, end);
        if (opening) {
          if (stack.length > baseDepth) {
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

    if (inJsxText && !isWsCode(code)) {
      stack[stack.length - 1].hasNonWhitespaceTextChild = true;
    }
    i += 1;
  }
}

/** Scan a single TSX source string and return all `nsh-neobrutalism` lint diagnostics. */
export function scanTsxSource(source) {
  const lineStarts = buildLineStarts(source);
  const { bindings, diagnostics } = parseImports(source, lineStarts);
  const stack = [];
  scanRange(source, 0, source.length, bindings, stack, 0, lineStarts, diagnostics);
  diagnostics.sort((a, b) => a.line - b.line || a.column - b.column || a.ruleId.localeCompare(b.ruleId));
  return diagnostics;
}
