import { computed, host, mount, platform, Scroll, signal, Text, View, windowSize } from "nsh";
import { applyPalette, Button, Input, Tabs, TabsList, TabsTrigger } from "nsh-neobrutalism";
import sources from "./sources.json";
import { samples } from "./sample-registry";
import chartExamples from "./charts/catalog.json";
import { ChartExampleCard } from "./charts/example";
import "./samples/data-table/fonts/dm-sans-latin.woff2";

const entries = [...sources.guides].sort((first, second) => first.title.localeCompare(second.title));
const codeById: Record<string, string> = sources.code;
const gallerySamples = Object.fromEntries(chartExamples.map(example => [
  `chart-gallery--${example.id}`,
  () => <ChartExampleCard example={example} height={Math.max(0, windowSize().height - 4)} />,
]));
const previews = { ...samples, ...gallerySamples };
const centeredPreviews = new Set([
  "badge", "badge--neutral", "badge--with-icon", "command", "drawer", "kbd",
  "progress", "sheet", "slider", "slider--two-thumbs",
]);

function SampleBlock(props: { sample: string; id: string; rtl: boolean }) {
  const tab = signal("preview");
  return <View class="gap-2">
    <Tabs value={tab()} onValueChange={value => tab.set(value)}>
      <TabsList>
        <TabsTrigger testID={`${props.id}-preview`} value="preview">Preview</TabsTrigger>
        <TabsTrigger testID={`${props.id}-code`} value="code">Code</TabsTrigger>
      </TabsList>
    </Tabs>
    {() => {
      if (tab() === "code") return <Text class="font-mono text-sm">{codeById[props.sample]}</Text>;
      const Sample = samples[props.sample];
      return <View testID={`${props.id}-canvas`} class="w-full items-center border-2 border-border bg-secondary px-4 py-8" style={{ direction: props.rtl ? "rtl" : "ltr" }}><Sample /></View>;
    }}
  </View>;
}

function App() {
  const embedded = host.params.component;
  if (typeof embedded === "string" && Object.hasOwn(previews, embedded)) {
    const current = signal(embedded);
    host.on("select-component", (slug) => {
      if (typeof slug === "string" && Object.hasOwn(previews, slug)) current.set(slug);
    });
    return (
      <View class={platform.os === "web" ? "flex-1" : "flex-1 bg-secondary"}>
        {() => {
          const key = current();
          const Sample = previews[key];
          const gallery = Object.hasOwn(gallerySamples, key);
          return <Scroll class="flex-1">
            <View testID="sample-content" class={centeredPreviews.has(key) ? "w-full items-center justify-center min-h-[196px]" : "w-full items-center"} style={gallery ? { paddingRight: 4, paddingBottom: 4 } : key === "sidebar" ? undefined : {
              paddingHorizontal: windowSize().width >= 480
                ? (key === "calendar--range" ? 32 : 40)
                : (key === "pagination--icons-only" ? 8 : 20),
              paddingVertical: windowSize().width >= 480 ? 80 : 40,
            }}>
              <View testID={`demo-${key}`} class="w-full items-center"><Sample /></View>
            </View>
          </Scroll>;
        }}
      </View>
    );
  }

  const current = signal("data-table");
  const search = signal("");
  const rtl = signal(false);
  const menuOpen = signal(false);
  const entry = computed(() => entries.find((item) => item.id === current())!);

  return (
    <View class="flex-1 bg-background">
      <View class="flex-row items-center justify-between border-b-2 border-border bg-secondary p-3">
        <Text class="text-lg font-bold">NSH Neobrutalism Docs</Text>
        <View class="flex-row gap-2">
          <Button testID="rtl-toggle" size="sm" variant="neutral" label={rtl() ? "RTL" : "LTR"} onPress={() => rtl.set(!rtl())} />
          {() => windowSize().width < 760 ? (
            <Button testID="docs-menu" size="sm" label="Components" onPress={() => menuOpen.set(!menuOpen())} />
          ) : null}
        </View>
      </View>
      <View class="flex-1 flex-row">
        {() => windowSize().width >= 760 || menuOpen() ? (
          <View class="w-48 border-r-2 border-border bg-secondary">
            <Input testID="sidebar-search" placeholder="Find a component" accessibilityLabel="Search components" value={search()} onChange={({ value }) => search.set(value)} />
            <Scroll class="flex-1">
              {() => entries.filter((item) => item.id.includes(search().trim().toLowerCase()) || item.title.replace(/\s/g, "").toLowerCase().includes(search().trim().toLowerCase().replace(/\s/g, ""))).map((item) => (
                <Button label={item.title} testID={`nav-${item.id}`} variant={item.id === current() ? "default" : "noShadow"} class="justify-start rounded-none" onPress={() => {
                  current.set(item.id);
                  menuOpen.set(false);
                }} />
              ))}
            </Scroll>
          </View>
        ) : null}
        <Scroll class="flex-1" contentClass="p-4 gap-4">
          {() => {
            const guide = entry();
            return <View class="w-full gap-4">
              <Text class="text-2xl font-bold">{guide.title}</Text>
              <Text>{guide.description}</Text>
              <SampleBlock id="docs" sample={guide.id} rtl={rtl()} />
              <Text class="text-xl font-bold">Installation</Text>
              <Text class="font-mono text-sm">nsh add --path ../nsh-neobrutalism</Text>
              <Text class="text-xl font-bold">Usage</Text>
              <Text>{guide.usage}</Text>
              <Text class="font-mono text-sm">{guide.snippet}</Text>
              {guide.examples.length > 0 && <Text class="text-xl font-bold">Examples</Text>}
              {guide.examples.map(example => <View class="gap-2">
                <Text class="text-lg font-bold">{example.title}</Text>
                <SampleBlock id={`example-${example.key}`} sample={example.key} rtl={rtl()} />
              </View>)}
            </View>;
          }}
        </Scroll>
      </View>
    </View>
  );
}

applyPalette(undefined, undefined, { fontSans: "DM Sans 9pt, DM Sans, sans-serif" });
mount(App);
