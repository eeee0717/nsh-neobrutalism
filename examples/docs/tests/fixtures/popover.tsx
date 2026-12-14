import { mount, Scroll, signal, Text, View, type ViewRef } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "nsh-neobrutalism/popover";
import { applyPalette } from "nsh-neobrutalism/theme";

function PopoverFixture() {
  const uncontrolledOpen = signal(false);
  const lastReason = signal("none");
  const cancelCount = signal(0);
  const controlledOpen = signal(false);
  const actionClicks = signal(0);
  const anchorRef = signal<ViewRef | null>(null);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary" contentClass="p-8">
      <View class="gap-6 max-w-xl">
        <View
          testID="popover-outside-area"
          onPress={() => {}}
          class="flex-row flex-wrap gap-x-4 gap-y-1 p-2 rounded-(--radius) border-2 border-border bg-background"
        >
          <Text testID="popover-uncontrolled-log" class="text-xs font-bold text-foreground">
            {`Uncontrolled: ${uncontrolledOpen() ? "open" : "closed"}`}
          </Text>
          <Text testID="popover-reason-log" class="text-xs font-bold text-foreground">
            {`Reason: ${lastReason()}`}
          </Text>
          <Text testID="popover-cancel-log" class="text-xs font-bold text-foreground">
            {`Cancels: ${cancelCount()}`}
          </Text>
          <Text testID="popover-controlled-log" class="text-xs font-bold text-foreground">
            {`Controlled: ${controlledOpen() ? "open" : "closed"}`}
          </Text>
          <Text testID="popover-action-log" class="text-xs font-bold text-foreground">
            {`Actions: ${actionClicks()}`}
          </Text>
          <Text testID="popover-palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        <View class="flex-row flex-wrap items-center justify-center gap-4 pt-36">
          <Popover
            testID="popover-uncontrolled"
            onOpenChange={({ open, reason }) => {
              uncontrolledOpen.set(open);
              lastReason.set(reason);
            }}
            onCancel={() => cancelCount.update((n) => n + 1)}
            trigger={
              <Button testID="popover-trigger" size="sm">
                Open Popover
              </Button>
            }
          >
            <PopoverContent testID="popover-content" class="w-64">
              <PopoverHeader>
                <PopoverTitle testID="popover-title">Dimensions</PopoverTitle>
                <PopoverDescription testID="popover-description">
                  Configure the width and height of the active layer.
                </PopoverDescription>
              </PopoverHeader>
              <View class="flex-row items-center gap-2">
                <Button
                  testID="popover-inner-action"
                  size="xs"
                  variant="neutral"
                  onPress={() => actionClicks.update((n) => n + 1)}
                >
                  Apply Size
                </Button>
              </View>
            </PopoverContent>
          </Popover>

          <Popover
            testID="popover-controlled"
            open={controlledOpen()}
            onOpenChange={({ open }) => controlledOpen.set(open)}
            placement="top"
            align="start"
            offset={10}
            popupClass="w-60 bg-background text-foreground"
            trigger={
              <Button testID="popover-controlled-trigger" size="sm" variant="neutral">
                Controlled Top
              </Button>
            }
          >
            <PopoverContent testID="popover-controlled-content">
              <PopoverHeader>
                <PopoverTitle class="text-foreground">Top Aligned</PopoverTitle>
                <PopoverDescription class="text-foreground">
                  Controlled placement above the trigger.
                </PopoverDescription>
              </PopoverHeader>
              <Button
                testID="popover-controlled-close"
                size="xs"
                onPress={() => controlledOpen.set(false)}
              >
                Done
              </Button>
            </PopoverContent>
          </Popover>

          <Button
            testID="popover-external-toggle"
            size="sm"
            variant="noShadow"
            onPress={() => controlledOpen.update((v) => !v)}
          >
            Toggle Controlled
          </Button>
        </View>

        <View class="flex-row items-center justify-between pt-20">
          <Popover
            testID="popover-anchored"
            anchor={anchorRef()}
            placement="bottom"
            align="center"
            offset={8}
            trigger={
              <Button testID="popover-anchored-trigger" size="sm" variant="neutral">
                Open at Target
              </Button>
            }
          >
            <PopoverContent testID="popover-anchored-content" class="w-48">
              <PopoverHeader>
                <PopoverTitle>Anchored Elsewhere</PopoverTitle>
                <PopoverDescription>Positioned below the target box.</PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>

          <View
            testID="popover-external-anchor"
            ref={(el) => anchorRef.set(el)}
            class="px-4 py-2 rounded-(--radius) border-2 border-border bg-background"
          >
            <Text class="text-xs font-bold text-foreground">External Anchor</Text>
          </View>
        </View>

        <View class="flex-row items-center gap-3 pt-4">
          <Button
            testID="popover-palette-emerald"
            size="sm"
            variant="neutral"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          >
            Switch Emerald
          </Button>
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(PopoverFixture);
