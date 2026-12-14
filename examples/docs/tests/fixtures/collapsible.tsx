import { mount, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon } from "nsh-icon";
import { ChevronsUpDown } from "nsh-icon-lucide";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "nsh-neobrutalism/collapsible";
import { applyPalette } from "nsh-neobrutalism/theme";

function RetainedCounter() {
  const count = signal(0);
  return (
    <View class="rounded-(--radius) border-2 border-border bg-background p-3 gap-2">
      <Text testID="col-retained-count" class="text-sm text-foreground">
        {`Retained counter: ${count()}`}
      </Text>
      <BaseButton
        testID="col-retained-inc"
        onPress={() => count.update((n) => n + 1)}
        class="self-start rounded-(--radius) border-2 border-border bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground"
      >
        Bump Counter
      </BaseButton>
    </View>
  );
}

function CollapsibleFixture() {
  const controlledOpen = signal(true);
  const openChanges = signal(0);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary" contentClass="p-6">
      <View class="gap-6 max-w-2xl">
        {/* 1. Uncontrolled collapsible with defaultOpen=false, header row trigger, and state retention */}
        <Collapsible testID="col-uncontrolled" class="w-full max-w-md">
          <View class="flex flex-row items-center justify-between gap-3 rounded-(--radius) border-2 border-border bg-primary px-4 py-2.5 text-primary-foreground shadow-[4px_4px_0_0_var(--border)]">
            <Text class="text-sm font-bold text-primary-foreground">
              @nsh starred 3 packages
            </Text>
            <CollapsibleTrigger
              testID="col-u-trigger"
              accessibilityLabel="Toggle starred packages"
              class="size-8 p-0 bg-secondary text-foreground shadow-none hover:translate-x-0 hover:translate-y-0 active:translate-x-0 active:translate-y-0"
            >
              <Icon icon={ChevronsUpDown} size={16} />
            </CollapsibleTrigger>
          </View>
          <View class="rounded-(--radius) border-2 border-border bg-background px-4 py-2.5">
            <Text class="text-sm font-medium text-foreground">nsh-neobrutalism</Text>
          </View>
          <CollapsibleContent testID="col-u-content" class="gap-2">
            <View class="rounded-(--radius) border-2 border-border bg-background px-4 py-2.5">
              <Text class="text-sm font-medium text-foreground">nsh-icon</Text>
            </View>
            <RetainedCounter />
          </CollapsibleContent>
        </Collapsible>

        {/* 2. Controlled collapsible with reveal spring and reversed layout order (Content before Trigger) */}
        <View class="gap-2">
          <Text testID="col-controlled-readout" class="text-xs font-bold text-foreground">
            {`Controlled open: ${controlledOpen()} (${openChanges()})`}
          </Text>
          <Collapsible
            testID="col-controlled"
            open={controlledOpen()}
            reveal
            onOpenChange={(next) => {
              controlledOpen.set(next);
              openChanges.update((n) => n + 1);
            }}
            class="w-full max-w-md"
          >
            <CollapsibleContent
              testID="col-c-content"
              class="rounded-(--radius) border-2 border-border bg-background px-4 py-3"
            >
              Content placed before trigger with native reveal spring.
            </CollapsibleContent>
            <CollapsibleTrigger testID="col-c-trigger">
              {controlledOpen() ? "Hide Reveal Panel" : "Show Reveal Panel"}
            </CollapsibleTrigger>
          </Collapsible>
        </View>

        {/* 3. Disabled collapsible */}
        <Collapsible
          testID="col-disabled"
          defaultOpen={false}
          disabled
          class="w-full max-w-md"
        >
          <CollapsibleTrigger testID="col-d-trigger">
            Disabled Trigger
          </CollapsibleTrigger>
          <CollapsibleContent
            testID="col-d-content"
            class="rounded-(--radius) border-2 border-border bg-background px-4 py-3"
          >
            Should never become visible.
          </CollapsibleContent>
        </Collapsible>

        {/* Palette switch control */}
        <View class="flex flex-row items-center justify-between gap-3">
          <Text testID="col-palette-label" class="text-sm font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <BaseButton
            testID="col-palette-violet"
            onPress={() => {
              applyPalette("violet");
              paletteLabel.set("violet");
            }}
            class="rounded-(--radius) border-2 border-border bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
          >
            Switch Violet
          </BaseButton>
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(CollapsibleFixture);
