import { fileURLToPath } from "node:url";

const PLUGIN_SPECIFIER = fileURLToPath(new URL("./oxlint-plugin.mjs", import.meta.url));

export const rules = {
  "nsh-neobrutalism/no-restyle": "error",
  "nsh-neobrutalism/no-raw-tokens": "error",
  "nsh-neobrutalism/no-raw-base-import": "error",
  "nsh-neobrutalism/icon-button-needs-label": "error",
  "nsh-neobrutalism/no-list-child-spacing": "error",
  "nsh-neobrutalism/no-classname-prop": "error",
  "nsh-neobrutalism/no-nsh-pitfalls": "error",
};

export const preset = {
  jsPlugins: [
    {
      name: "nsh-neobrutalism",
      specifier: PLUGIN_SPECIFIER,
    },
  ],
  rules,
};

export default preset;
