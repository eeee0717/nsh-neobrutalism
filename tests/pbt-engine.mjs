const DEFAULT_SEED = 0x5eeda11;

export function parseSeed(raw = process.env.PBT_SEED) {
  if (!raw) return DEFAULT_SEED;
  const n = Number(raw);
  return Number.isFinite(n) ? (n >>> 0) : DEFAULT_SEED;
}

/** Deterministic Mulberry32 PRNG. */
export function createRng(seed = DEFAULT_SEED) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    bool(p = 0.5) {
      return this.next() < p;
    },
    pick(arr) {
      return arr[this.int(0, arr.length - 1)];
    },
  };
}

const EDGE_FLOATS = [0, -0, 1, -1, 0.5, -0.5, 1e-12, -1e-12, 1e308, -1e308, NaN, Infinity, -Infinity];
const PRINTABLE = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 _-:/[]!@#";

export const arb = {
  const: (v) => ({ generate: () => v, shrink: () => [] }),
  int: (min = -1000, max = 1000) => ({
    generate: (rng) => rng.int(min, max),
    shrink(v) {
      if (v === 0 || (v >= min && v <= max && Math.abs(v) <= 1 && 0 >= min && 0 <= max)) {
        return 0 >= min && 0 <= max && v !== 0 ? [0] : [];
      }
      const mid = Math.trunc(v / 2);
      const out = [];
      if (0 >= min && 0 <= max && v !== 0) out.push(0);
      if (mid !== v && mid >= min && mid <= max) out.push(mid);
      return out;
    },
  }),
  float: () => ({
    generate(rng) {
      if (rng.bool(0.25)) return rng.pick(EDGE_FLOATS);
      return (rng.next() - 0.5) * 1e6;
    },
    shrink(v) {
      return Number.isNaN(v) || v === 0 ? [] : [0];
    },
  }),
  finiteFloat: (min = -1000, max = 1000) => ({
    generate: (rng) => min + rng.next() * (max - min),
    shrink: (v) => (v === 0 ? [] : [0 >= min && 0 <= max ? 0 : min]),
  }),
  bool: () => ({
    generate: (rng) => rng.bool(),
    shrink: (v) => (v ? [false] : []),
  }),
  oneOf: (...values) => ({
    generate: (rng) => rng.pick(values),
    shrink: (v) => (values.length > 0 && v !== values[0] ? [values[0]] : []),
  }),
  choose: (...gens) => ({
    generate: (rng) => rng.pick(gens).generate(rng),
    shrink: () => [],
  }),
  string: (maxLen = 24, alphabet = PRINTABLE) => ({
    generate(rng) {
      const len = rng.int(0, maxLen);
      let s = "";
      for (let i = 0; i < len; i += 1) {
        s += alphabet[rng.int(0, alphabet.length - 1)];
      }
      return s;
    },
    shrink(s) {
      if (!s || s.length === 0) return [];
      const half = s.slice(0, Math.floor(s.length / 2));
      return half === "" ? [""] : ["", half];
    },
  }),
  ident: () => arb.oneOf("id", "name", "email", "age", "status", "toString", "constructor", "__proto__", ""),
  date: () => ({
    generate(rng) {
      if (rng.bool(0.2)) return new Date(NaN);
      return new Date(rng.int(-8.6e12, 8.6e12));
    },
    shrink: () => [],
  }),
  array: (gen, maxLen = 12, minLen = 0) => ({
    generate(rng) {
      const len = rng.int(minLen, maxLen);
      const out = new Array(len);
      for (let i = 0; i < len; i += 1) out[i] = gen.generate(rng);
      return out;
    },
    shrink(arr) {
      if (!Array.isArray(arr) || arr.length <= minLen) return [];
      const out = [];
      if (minLen === 0) out.push([]);
      const mid = Math.max(minLen, Math.floor(arr.length / 2));
      if (mid < arr.length) out.push(arr.slice(0, mid));
      if (arr.length - 1 >= minLen) out.push(arr.slice(0, arr.length - 1));
      return out;
    },
  }),
  record: (shape) => {
    const keys = Object.keys(shape);
    return {
      generate(rng) {
        const obj = {};
        for (const k of keys) obj[k] = shape[k].generate(rng);
        return obj;
      },
      shrink(obj) {
        const out = [];
        for (const k of keys) {
          if (shape[k].shrink) {
            for (const nextVal of shape[k].shrink(obj[k])) {
              out.push({ ...obj, [k]: nextVal });
            }
          }
        }
        return out;
      },
    };
  },
  maybe: (gen, pUndefined = 0.25) => ({
    generate: (rng) => (rng.bool(pUndefined) ? undefined : gen.generate(rng)),
    shrink: (v) => (v === undefined ? [] : [undefined, ...(gen.shrink ? gen.shrink(v) : [])]),
  }),
};

function isFailure(predicate, args) {
  try {
    const ok = predicate(...args);
    return ok === false ? new Error("Property returned false") : null;
  } catch (err) {
    return err instanceof Error ? err : new Error(String(err));
  }
}

function shrinkArgs(gens, args, predicate, maxSteps = 30) {
  let best = args;
  for (let step = 0; step < maxSteps; step += 1) {
    let improved = false;
    for (let i = 0; i < gens.length; i += 1) {
      const g = gens[i];
      if (!g.shrink) continue;
      for (const candidateVal of g.shrink(best[i])) {
        const nextArgs = best.slice();
        nextArgs[i] = candidateVal;
        if (isFailure(predicate, nextArgs)) {
          best = nextArgs;
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
    if (!improved) break;
  }
  return best;
}

export function forAll(name, generators, predicate, options = {}) {
  const trials = options.trials ?? 200;
  const seed = options.seed ?? parseSeed();
  const rng = createRng(seed);
  const gens = Array.isArray(generators) ? generators : [generators];

  for (let t = 0; t < trials; t += 1) {
    const sample = gens.map((g) => g.generate(rng));
    const err = isFailure(predicate, sample);
    if (err) {
      const shrunk = shrinkArgs(gens, sample, predicate);
      const repr = (() => {
        try {
          return JSON.stringify(shrunk, (_, v) =>
            typeof v === "number" && (Number.isNaN(v) || !Number.isFinite(v)) ? String(v) : v,
          );
        } catch {
          return String(shrunk);
        }
      })();
      throw new Error(
        `[PBT FAIL] ${name} (seed=${seed}, trial=${t + 1}/${trials})\nCounterexample: ${repr}\nCause: ${err.message}`,
      );
    }
  }
  return { name, trials, seed };
}
