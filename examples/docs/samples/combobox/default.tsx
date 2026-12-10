import { Combobox } from "nsh-neobrutalism";

const options = [
  { value: "next.js", title: "Next.js" },
  { value: "sveltekit", title: "SvelteKit" },
  { value: "nuxt.js", title: "Nuxt.js" },
  { value: "remix", title: "Remix" },
  { value: "astro", title: "Astro" },
];
export default function Example() {
  return (
    <Combobox
      class="w-full max-w-xs"
      accessibilityLabel="Select framework..."
      placeholder="Select framework..."
      items={options}
    />
  );
}
