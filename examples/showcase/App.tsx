import { computed, mount, Scroll, signal, Text, View } from "nsh";
import {
  applyPalette,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  colorModes,
  colors,
  DEFAULT_COLOR_MODE,
  DEFAULT_COLOR_NAME,
  getPalette,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTitle,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  type ColorMode,
} from "nsh-neobrutalism";
import {
  DEMO_REGISTRY,
  filterDemos,
  groupDemosByCategory,
  MILESTONES,
  type DemoEntry,
  type MilestoneFilter,
} from "./demos/registry";

function OverviewSection(props: {
  entries: readonly DemoEntry[];
  mode: () => ColorMode;
  paletteName: () => string;
  isRtl: () => boolean;
  onSelectDemo: (id: string) => void;
}) {
  const writingDirection = () => (props.isRtl() ? "rtl" : "ltr") as "rtl" | "ltr";
  const v01Count = props.entries.filter((entry) => entry.milestone === "v0.1").length;
  const v02Count = props.entries.filter((entry) => entry.milestone === "v0.2").length;
  const v03Count = props.entries.filter((entry) => entry.milestone === "v0.3").length;
  const v10Count = props.entries.filter((entry) => entry.milestone === "v1.0").length;

  return (
    <View testID="demo-overview" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle style={{ writingDirection: writingDirection() }}>
            NSH Neobrutalism Workbench
          </CardTitle>
          <CardDescription style={{ writingDirection: writingDirection() }}>
            Zero-config Neobrutalism design system for Native Shell (macOS & Web).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text
            class="text-sm text-foreground"
            style={{ writingDirection: writingDirection() }}
          >
            {`${props.entries.length} components registered (${v01Count} v0.1 + ${v02Count} v0.2 + ${v03Count} v0.3 + ${v10Count} v1.0) across functional categories.`}
          </Text>
          <Text
            class="text-sm font-medium text-foreground"
            style={{ writingDirection: writingDirection() }}
          >
            {`Active palette: ${props.mode()} / ${props.paletteName()}`}
          </Text>
          <Text
            class="text-sm font-medium text-foreground"
            style={{ writingDirection: writingDirection() }}
          >
            {`Canvas direction: ${props.isRtl() ? "RTL" : "LTR"}`}
          </Text>
        </CardContent>
        <CardFooter>
          {props.entries.map((entry) => (
            <Button
              label={`Open ${entry.name}`}
              size="sm"
              variant="default"
              onPress={() => props.onSelectDemo(entry.id)}
            />
          ))}
        </CardFooter>
      </Card>
    </View>
  );
}

function App() {
  const activeId = signal<string>("overview");
  const mode = signal<ColorMode>(DEFAULT_COLOR_MODE);
  const paletteName = signal<string>(DEFAULT_COLOR_NAME);
  const paletteOpen = signal(false);
  const isRtl = signal(false);
  const writingDirection = () => isRtl() ? "rtl" : "ltr";
  const searchQuery = signal("");
  const milestoneFilter = signal<MilestoneFilter>("all");

  const activePalette = computed(() => getPalette(mode(), paletteName()));

  const selectMode = (nextMode: ColorMode) => {
    mode.set(nextMode);
    const available = colors[nextMode];
    const nextPalette =
      available.find((p) => p.name === paletteName())?.name ?? available[0].name;
    paletteName.set(nextPalette);
    applyPalette(nextPalette, nextMode);
  };

  const selectPalette = (name: string) => {
    paletteName.set(name);
    applyPalette(name, mode());
  };

  const filteredEntries = computed(() =>
    filterDemos(DEMO_REGISTRY, {
      milestone: milestoneFilter(),
      query: searchQuery(),
    }),
  );
  const grouped = computed(() => groupDemosByCategory(filteredEntries()));
  const activeEntry = computed(() =>
    DEMO_REGISTRY.find((entry) => entry.id === activeId()),
  );

  return (
    <View class="flex-1 bg-background pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">
      {/* Persistent Top Bar */}
      <View class="flex-row items-center justify-between gap-4 border-b-2 border-border bg-background px-4 py-3">
        <View class="flex-row items-center gap-3">
          <Text class="text-xl font-bold text-foreground">
            NSH Neobrutalism
          </Text>
          <Badge testID="header-milestone-badge" class="font-bold">
            v1.0
          </Badge>
        </View>

        <View class="flex-row items-center gap-2">
          <Popover
            open={paletteOpen()}
            onOpenChange={({ open }) => paletteOpen.set(open)}
            // Keep popup open across rapid 30-palette theme updates on macOS; Escape and trigger still close it.
            closeOnPressOutside={false}
            placement="bottom"
            align="end"
            offset={8}
            popupClass="bg-background text-foreground w-80"
            trigger={
              <Button
                testID="palette-trigger"
                size="sm"
                variant="neutral"
                class="w-68 justify-between"
                accessibilityLabel="Open palette switcher"
              >
                <View class="flex-row items-center gap-2">
                  <View
                    class="w-3 h-3 rounded-full border border-border"
                    style={{ backgroundColor: activePalette()?.main }}
                  />
                  <Text class="text-sm font-medium text-foreground">
                    {`Palette: ${mode()} / ${paletteName()}`}
                  </Text>
                </View>
              </Button>
            }
          >
            <PopoverContent testID="palette-popover-content">
              <View class="flex-row items-center justify-between gap-2">
                <PopoverTitle class="text-foreground">
                  30 Built-in Palettes
                </PopoverTitle>
                <Text class="text-xs font-medium text-foreground">
                  {`${mode()} / ${paletteName()}`}
                </Text>
              </View>

              <Tabs
                value={mode()}
                onValueChange={(next) => selectMode(next as ColorMode)}
              >
                <TabsList class="w-full">
                  {colorModes.map((item) => (
                    <TabsTrigger
                      testID={`palette-mode-${item.value}`}
                      value={item.value}
                      class="flex-1"
                    >
                      {item.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <View class="flex-row flex-wrap gap-1.5">
                <Each of={colors[mode()]} key={(palette) => palette.name}>
                  {(palette) => (
                    <Button
                      testID={`palette-color-${palette().name}`}
                      size="xs"
                      variant={paletteName() === palette().name ? "default" : "neutral"}
                      onPress={() => selectPalette(palette().name)}
                    >
                      <View class="flex-row items-center gap-1.5">
                        <View
                          class="w-2.5 h-2.5 rounded-full border border-border"
                          style={{ backgroundColor: palette().main }}
                        />
                        <Text class="text-xs font-medium">{palette().name}</Text>
                      </View>
                    </Button>
                  )}
                </Each>
              </View>
            </PopoverContent>
          </Popover>

          <View class="flex-row items-center rounded-(--radius) border-2 border-border bg-secondary px-2.5 h-9">
            <Switch
              testID="rtl-toggle"
              size="sm"
              checked={isRtl()}
              onChange={({ checked }) => isRtl.set(checked)}
              accessibilityLabel="Toggle RTL layout"
            >
              <Label class="text-xs font-bold">
                {isRtl() ? "RTL: On" : "RTL: Off"}
              </Label>
            </Switch>
          </View>
        </View>
      </View>

      {/* Workbench Body: Sidebar + Active Demo Canvas */}
      <View class="flex-1 flex-row">
        {/* Left Navigation Sidebar */}
        <View class="w-64 shrink-0 border-r-2 border-border bg-background">
          <View class="p-3 border-b-2 border-border gap-3">
            <Input
              testID="sidebar-search"
              accessibilityLabel="Search components"
              placeholder="Search components..."
              value={searchQuery()}
              onChange={(e) => searchQuery.set(e.value)}
              class="h-9"
            />

            <View class="flex-row flex-wrap gap-1.5">
              {(["all", ...MILESTONES] as MilestoneFilter[]).map((m) => (
                <Button
                  testID={`filter-${m}`}
                  label={m === "all" ? "All" : m}
                  size="xs"
                  variant={milestoneFilter() === m ? "default" : "neutral"}
                  onPress={() => milestoneFilter.set(m)}
                />
              ))}
            </View>

            <Button
              testID="nav-overview"
              label="Overview"
              size="sm"
              variant={activeId() === "overview" ? "default" : "neutral"}
              class="w-full justify-start"
              onPress={() => activeId.set("overview")}
            />
          </View>

          <Scroll class="flex-1" contentClass="p-3 gap-4">
            {() => {
              const sections = grouped();
              if (sections.length === 0) {
                return (
                  <View
                    testID="sidebar-empty"
                    class="rounded-(--radius) border-2 border-dashed border-border bg-secondary p-3"
                  >
                    <Text class="text-xs font-medium text-foreground">
                      No components match your filter.
                    </Text>
                  </View>
                );
              }
              return sections.map((section) => (
                <View class="gap-2">
                  <Text class="text-xs font-bold uppercase tracking-wider text-foreground px-1">
                    {section.category}
                  </Text>
                  <View class="gap-2">
                    {section.items.map((entry) => (
                      <Button
                        testID={`nav-${entry.id}`}
                        accessibilityLabel={entry.name}
                        size="sm"
                        variant={activeId() === entry.id ? "default" : "neutral"}
                        class="w-full justify-between px-3"
                        onPress={() => activeId.set(entry.id)}
                      >
                        <View class="flex-row items-center justify-between w-full gap-2">
                          <Text class="text-sm font-bold">{entry.name}</Text>
                          <Badge variant="neutral" class="px-1.5 py-0 font-bold">
                            {entry.milestone}
                          </Badge>
                        </View>
                      </Button>
                    ))}
                  </View>
                </View>
              ));
            }}
          </Scroll>
        </View>

        {/* Scrollable Main Canvas (>= 4px clearance prevents clipping 4px offset shadows) */}
        <Scroll class="flex-1 bg-secondary" contentClass="p-6">
          <View
            testID="demo-canvas"
            class="gap-6 max-w-3xl w-full self-center"
            style={{ direction: isRtl() ? "rtl" : "ltr" }}
          >
            {() => {
              const entry = activeEntry();
              if (!entry) {
                return (
                  <OverviewSection
                    entries={DEMO_REGISTRY}
                    mode={mode}
                    paletteName={paletteName}
                    isRtl={isRtl}
                    onSelectDemo={(id) => activeId.set(id)}
                  />
                );
              }
              return (
                <View class="gap-4">
                  <View class="gap-1">
                    <View class="flex-row items-center gap-2">
                      <Text
                        testID="demo-canvas-title"
                        class="text-2xl font-bold text-foreground"
                        style={{ writingDirection: writingDirection() }}
                      >
                        {entry.name}
                      </Text>
                      <Badge class="font-bold">
                        {entry.milestone}
                      </Badge>
                    </View>
                    {entry.description ? (
                      <Text
                        class="text-sm font-medium text-foreground"
                        style={{ writingDirection: writingDirection() }}
                      >
                        {entry.description}
                      </Text>
                    ) : null}
                  </View>
                  {entry.demo()}
                </View>
              );
            }}
          </View>
        </Scroll>
      </View>
    </View>
  );
}

applyPalette();
mount(App);
