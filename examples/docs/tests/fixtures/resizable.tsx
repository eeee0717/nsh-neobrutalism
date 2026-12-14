import { mount, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronsUpDown } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "nsh-neobrutalism/resizable";
import { applyPalette } from "nsh-neobrutalism/theme";

function ResizableFixture() {
  const horizSizes = signal<number[]>([]);
  const panelASize = signal(180);
  const vertSizes = signal<number[]>([]);
  const lockedSizes = signal<number[]>([]);
  const showInspector = signal(true);
  const paletteLabel = signal("green");

  return (
    <View class="flex-1 bg-secondary p-6 gap-5">
      <View class="flex flex-row flex-wrap items-center gap-3">
        <Text testID="res-horiz-log" class="text-xs font-bold text-foreground">
          {`HorizSizes: ${horizSizes().map((s) => Math.round(s)).join(",")}`}
        </Text>
        <Text testID="res-panel-a-log" class="text-xs font-bold text-foreground">
          {`PanelA: ${Math.round(panelASize())}`}
        </Text>
        <Text testID="res-vert-log" class="text-xs font-bold text-foreground">
          {`VertSizes: ${vertSizes().map((s) => Math.round(s)).join(",")}`}
        </Text>
        <Text testID="res-locked-log" class="text-xs font-bold text-foreground">
          {`LockedSizes: ${lockedSizes().length}`}
        </Text>
        <Text testID="res-palette-log" class="text-xs font-bold text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>
        <Button
          testID="res-toggle-inspector"
          label={showInspector() ? "Hide Inspector" : "Show Inspector"}
          size="sm"
          variant="neutral"
          onPress={() => showInspector.update((v) => !v)}
        />
        <Button
          testID="res-palette-emerald"
          label="Switch Emerald"
          size="sm"
          variant="neutral"
          onPress={() => {
            applyPalette("emerald");
            paletteLabel.set("emerald");
          }}
        />
      </View>

      {/* 1. Horizontal ResizablePanelGroup with withHandle, minSize/maxSize, and onResize */}
      <View class="gap-1.5">
        <Text class="text-sm font-bold text-foreground">
          Horizontal Split (withHandle + min/max)
        </Text>
        <View class="h-32 w-full">
          <ResizablePanelGroup
            testID="res-horiz-group"
            axis="horizontal"
            withHandle
            handleAccessibilityLabel="Horizontal divider"
            onResize={({ sizes }) => horizSizes.set(sizes)}
          >
            <ResizablePanel
              testID="res-horiz-a"
              size={180}
              minSize={100}
              maxSize={280}
              onResize={({ size }) => panelASize.set(size)}
              class="bg-primary p-3 justify-center"
            >
              <Text class="text-sm font-bold text-primary-foreground">Sidebar</Text>
              <Text class="text-xs text-primary-foreground">min 100 / max 280</Text>
            </ResizablePanel>
            <ResizablePanel
              testID="res-horiz-b"
              minSize={120}
              class="bg-background p-3 justify-center"
            >
              <Text class="text-sm font-bold text-foreground">Main Canvas</Text>
              <Text class="text-xs text-foreground">Flexible pane</Text>
            </ResizablePanel>
          </ResizablePanelGroup>
        </View>
      </View>

      {/* 2. Fixed + visible toggleable panel + custom renderHandle */}
      <View class="gap-1.5">
        <Text class="text-sm font-bold text-foreground">
          Fixed & Toggleable Visible Panel
        </Text>
        <View class="h-24 w-full">
          <ResizablePanelGroup
            testID="res-vis-group"
            axis="horizontal"
            renderHandle={(ctx) => (
              <ResizableHandle
                testID={`res-custom-grip-${ctx.index}`}
                axis={ctx.axis}
                state={ctx.state}
                withHandle
                icon={<Icon icon={ChevronsUpDown} size={12} />}
              />
            )}
          >
            <ResizablePanel
              testID="res-vis-main"
              minSize={120}
              class="bg-background p-3 justify-center"
            >
              <Text class="text-xs font-bold text-foreground">Primary Content</Text>
            </ResizablePanel>
            <ResizablePanel
              testID="res-vis-inspector"
              size={140}
              minSize={100}
              fixed
              visible={showInspector()}
              class="bg-primary p-3 justify-center"
            >
              <Text class="text-xs font-bold text-primary-foreground">
                Fixed Inspector
              </Text>
            </ResizablePanel>
          </ResizablePanelGroup>
        </View>
      </View>

      {/* 3. Vertical ResizablePanelGroup (via orientation="vertical") */}
      <View class="gap-1.5">
        <Text class="text-sm font-bold text-foreground">Vertical Split</Text>
        <View class="h-44 w-full">
          <ResizablePanelGroup
            testID="res-vert-group"
            orientation="vertical"
            withHandle
            handleAccessibilityLabel="Vertical divider"
            onResize={({ sizes }) => vertSizes.set(sizes)}
          >
            <ResizablePanel
              testID="res-vert-top"
              size={80}
              minSize={50}
              maxSize={130}
              class="bg-background p-3 justify-center"
            >
              <Text class="text-xs font-bold text-foreground">Top Pane</Text>
            </ResizablePanel>
            <ResizablePanel
              testID="res-vert-bottom"
              minSize={50}
              class="bg-primary p-3 justify-center"
            >
              <Text class="text-xs font-bold text-primary-foreground">Bottom Pane</Text>
            </ResizablePanel>
          </ResizablePanelGroup>
        </View>
      </View>

      {/* 4. Disabled ResizablePanelGroup */}
      <View class="gap-1.5">
        <Text class="text-sm font-bold text-foreground">Disabled Split</Text>
        <View class="h-24 w-full">
          <ResizablePanelGroup
            testID="res-locked-group"
            axis="horizontal"
            disabled
            withHandle
            handleAccessibilityLabel="Locked divider"
            onResize={({ sizes }) => lockedSizes.set(sizes)}
          >
            <ResizablePanel
              testID="res-locked-a"
              size={180}
              minSize={100}
              class="bg-background p-3 justify-center"
            >
              <Text class="text-xs font-bold text-foreground">Locked Left</Text>
            </ResizablePanel>
            <ResizablePanel
              testID="res-locked-b"
              minSize={100}
              class="bg-secondary p-3 justify-center"
            >
              <Text class="text-xs font-bold text-foreground">Locked Right</Text>
            </ResizablePanel>
          </ResizablePanelGroup>
        </View>
      </View>
    </View>
  );
}

applyPalette();
mount(ResizableFixture);
