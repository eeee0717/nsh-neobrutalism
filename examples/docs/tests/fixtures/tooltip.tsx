import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { applyPalette } from "nsh-neobrutalism/theme";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
} from "nsh-neobrutalism/tooltip";

function TooltipFixture() {
  const nativeClicks = signal(0);
  const triggerClicks = signal(0);
  const controlledOpen = signal(false);
  const mergedControlledOpen = signal(false);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary" contentClass="p-8">
      <View class="gap-6 max-w-xl">
        <View
          testID="tooltip-outside"
          onPress={() => {}}
          class="flex-row flex-wrap gap-x-4 gap-y-1 p-2 rounded-(--radius) border-2 border-border bg-background"
        >
          <Text testID="tooltip-native-clicks" class="text-xs font-bold text-foreground">
            {`NativeClicks: ${nativeClicks()}`}
          </Text>
          <Text testID="tooltip-trigger-clicks" class="text-xs font-bold text-foreground">
            {`TriggerClicks: ${triggerClicks()}`}
          </Text>
          <Text testID="tooltip-controlled-log" class="text-xs font-bold text-foreground">
            {`Controlled: ${controlledOpen() ? "open" : "closed"}`}
          </Text>
          <Text testID="tooltip-palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        {/* Native HostProps.tooltip, TooltipTrigger convenience wrapper, and disabled tooltip */}
        <View class="flex-row flex-wrap items-center gap-4 pt-12">
          <Button
            testID="tooltip-native-btn"
            size="sm"
            onPress={() => nativeClicks.update((n) => n + 1)}
            tooltip={
              <Tooltip testID="tooltip-native-bubble">
                Copy shortcut
              </Tooltip>
            }
          >
            Copy
          </Button>

          <TooltipTrigger
            testID="tooltip-trigger-wrap"
            content="Save draft"
            tooltipTestID="tooltip-trigger-bubble"
          >
            <Button
              testID="tooltip-trigger-btn"
              size="sm"
              variant="neutral"
              onPress={() => triggerClicks.update((n) => n + 1)}
            >
              Save
            </Button>
          </TooltipTrigger>

          <View
            testID="tooltip-disabled-wrap"
            class="self-start"
            tooltip={
              <Tooltip testID="tooltip-disabled-bubble" disabled>
                Never shown
              </Tooltip>
            }
          >
            <Button testID="tooltip-disabled-btn" size="sm" variant="neutral">
              Disabled Tip
            </Button>
          </View>
        </View>

        {/* TooltipProvider defaults (delay=200, placement="bottom") + nested disabled override */}
        <TooltipProvider delay={200} placement="bottom" align="start" offset={10}>
          <View class="flex-row flex-wrap items-center gap-4 pt-8">
            <TooltipTrigger
              content="Provider tip A"
              tooltipTestID="tooltip-provider-a"
            >
              <Button testID="tooltip-provider-btn-a" size="sm" variant="neutral">
                Provider A
              </Button>
            </TooltipTrigger>

            <TooltipTrigger
              tooltip={
                <Tooltip testID="tooltip-provider-b">
                  Provider tip B
                </Tooltip>
              }
            >
              <Button testID="tooltip-provider-btn-b" size="sm" variant="neutral">
                Provider B
              </Button>
            </TooltipTrigger>

            <TooltipProvider disabled>
              <View
                class="self-start"
                tooltip={
                  <Tooltip testID="tooltip-provider-disabled-bubble">
                    Suppressed tip
                  </Tooltip>
                }
              >
                <Button testID="tooltip-provider-disabled-btn" size="sm" variant="neutral">
                  Subtree Disabled
                </Button>
              </View>

              <View
                class="self-start"
                tooltip={
                  <Tooltip testID="tooltip-provider-override-bubble" disabled={false}>
                    Re-enabled tip
                  </Tooltip>
                }
              >
                <Button testID="tooltip-provider-override-btn" size="sm" variant="neutral">
                  Override Enabled
                </Button>
              </View>
            </TooltipProvider>
          </View>
        </TooltipProvider>

        {/* Controlled open and defaultOpen for deterministic inspection and real-target snap() */}
        <View class="flex-row flex-wrap items-center gap-4 pt-16">
          <TooltipTrigger
            content="Controlled tooltip hint"
            placement="top"
            open={controlledOpen()}
            onOpenChange={({ open }) => controlledOpen.set(open)}
            tooltipTestID="tooltip-controlled-bubble"
          >
            <Button testID="tooltip-controlled-btn" size="sm">
              Controlled Target
            </Button>
          </TooltipTrigger>

          <Button
            testID="tooltip-controlled-toggle"
            size="sm"
            variant="noShadow"
            onPress={() => controlledOpen.update((v) => !v)}
          >
            Toggle Tooltip
          </Button>

          <View
            class="self-start"
            tooltip={
              <Tooltip
                testID="tooltip-default-open-bubble"
                defaultOpen
                placement="right"
              >
                Default open tip
              </Tooltip>
            }
          >
            <Button testID="tooltip-default-open-btn" size="sm" variant="neutral">
              Default Open
            </Button>
          </View>
        </View>

        {/* TooltipTrigger merging overrides onto a pre-built <Tooltip> element */}
        <View class="flex-row flex-wrap items-center gap-4 pt-4">
          <TooltipTrigger
            placement="bottom"
            delay={150}
            tooltip={
              <Tooltip testID="tooltip-merged-bubble">
                Merged tooltip props
              </Tooltip>
            }
          >
            <Button testID="tooltip-merged-btn" size="sm" variant="neutral">
              Merged Hover
            </Button>
          </TooltipTrigger>

          <TooltipTrigger
            disabled
            tooltip={
              <Tooltip testID="tooltip-merged-disabled-bubble">
                Blocked by trigger disabled
              </Tooltip>
            }
          >
            <Button testID="tooltip-merged-disabled-btn" size="sm" variant="neutral">
              Merged Disabled
            </Button>
          </TooltipTrigger>

          <TooltipTrigger
            open={mergedControlledOpen()}
            placement="bottom"
            tooltip={
              <Tooltip testID="tooltip-merged-controlled-bubble">
                Merged controlled tip
              </Tooltip>
            }
          >
            <Button
              testID="tooltip-merged-controlled-btn"
              size="sm"
              variant="neutral"
              onPress={() => mergedControlledOpen.update((v) => !v)}
            >
              Merged Controlled
            </Button>
          </TooltipTrigger>
        </View>

        <View class="flex-row items-center gap-3 pt-6">
          <Button
            testID="tooltip-palette-emerald"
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
mount(TooltipFixture);
