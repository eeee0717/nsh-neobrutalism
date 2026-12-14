import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { HoverCard, HoverCardContent } from "nsh-neobrutalism/hover-card";
import { applyPalette } from "nsh-neobrutalism/theme";

function HoverCardFixture() {
  const uncontrolledOpen = signal(false);
  const lastReason = signal("none");
  const followCount = signal(0);
  const controlledOpen = signal(false);
  const controlledReason = signal("none");
  const controlledClicks = signal(0);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary" contentClass="p-8">
      <View class="gap-6 max-w-xl">
        <View
          testID="hover-card-outside"
          onPress={() => {}}
          class="flex-row flex-wrap gap-x-4 gap-y-1 p-2 rounded-(--radius) border-2 border-border bg-background"
        >
          <Text testID="hover-card-uncontrolled-log" class="text-xs font-bold text-foreground">
            {`Uncontrolled: ${uncontrolledOpen() ? "open" : "closed"}`}
          </Text>
          <Text testID="hover-card-reason-log" class="text-xs font-bold text-foreground">
            {`Reason: ${lastReason()}`}
          </Text>
          <Text testID="hover-card-follow-log" class="text-xs font-bold text-foreground">
            {`Follows: ${followCount()}`}
          </Text>
          <Text testID="hover-card-controlled-log" class="text-xs font-bold text-foreground">
            {`Controlled: ${controlledOpen() ? "open" : "closed"}`}
          </Text>
          <Text testID="hover-card-controlled-reason-log" class="text-xs font-bold text-foreground">
            {`ControlledReason: ${controlledReason()}`}
          </Text>
          <Text testID="hover-card-controlled-clicks-log" class="text-xs font-bold text-foreground">
            {`CardClicks: ${controlledClicks()}`}
          </Text>
          <Text testID="hover-card-palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        <View class="flex-row flex-wrap items-center gap-4 pt-44">
          <HoverCard
            testID="hover-card-uncontrolled"
            onOpenChange={({ open, reason }) => {
              uncontrolledOpen.set(open);
              lastReason.set(reason);
            }}
            trigger={
              <Button testID="hover-card-trigger" size="sm" variant="neutral">
                @nsh_ui
              </Button>
            }
          >
            <HoverCardContent testID="hover-card-content">
              <View class="flex-row items-center justify-between gap-2">
                <Text class="text-sm font-bold text-primary-foreground">@nsh_ui</Text>
                <Text class="text-xs font-bold text-primary-foreground">v0.2</Text>
              </View>
              <Text class="text-sm font-medium text-primary-foreground">
                Neobrutalism UI components built for Native Shell desktop and web apps.
              </Text>
              <View class="flex-row items-center gap-2 pt-1">
                <Button
                  testID="hover-card-follow"
                  size="xs"
                  variant="neutral"
                  onPress={() => followCount.update((n) => n + 1)}
                >
                  Follow Project
                </Button>
              </View>
            </HoverCardContent>
          </HoverCard>

          <HoverCard
            testID="hover-card-controlled"
            open={controlledOpen()}
            onOpenChange={({ open, reason }) => {
              controlledOpen.set(open);
              controlledReason.set(reason);
            }}
            placement="top"
            align="start"
            offset={10}
            popupClass="w-72"
            trigger={
              <Button testID="hover-card-controlled-trigger" size="sm">
                Controlled Preview
              </Button>
            }
          >
            <HoverCardContent testID="hover-card-controlled-content">
              <Text class="text-sm font-bold text-primary-foreground">
                Release Preview
              </Text>
              <Text class="text-sm font-medium text-primary-foreground">
                HoverCard renders interactive buttons without trapping keyboard focus.
              </Text>
              <View class="flex-row items-center gap-2 pt-1">
                <Button
                  testID="hover-card-controlled-action"
                  size="xs"
                  variant="neutral"
                  onPress={() => controlledClicks.update((n) => n + 1)}
                >
                  Inspect Build
                </Button>
              </View>
            </HoverCardContent>
          </HoverCard>

          <Button
            testID="hover-card-controlled-toggle"
            size="sm"
            variant="noShadow"
            onPress={() => controlledOpen.update((v) => !v)}
          >
            Toggle Controlled
          </Button>
        </View>

        <View class="flex-row items-center gap-3 pt-28">
          <Button
            testID="hover-card-palette-emerald"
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
mount(HoverCardFixture);
