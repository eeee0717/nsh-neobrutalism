import { mount, Scroll, signal, Text, View, type InputRef } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { Button } from "nsh-neobrutalism/button";
import { Label } from "nsh-neobrutalism/label";
import { applyPalette } from "nsh-neobrutalism/theme";

function LabelFixture() {
  let targetInputRef: InputRef | undefined;
  const pressCount = signal(0);
  const focusCount = signal(0);
  const objectFocusCount = signal(0);
  const paletteLabel = signal("green");

  const customTarget = {
    focus: () => objectFocusCount.update((n) => n + 1),
  };

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-md">
        <Text testID="label-press-count" class="text-sm font-medium text-foreground">
          {`Press count: ${pressCount()}`}
        </Text>
        <Text testID="label-focus-count" class="text-sm font-medium text-foreground">
          {`Focus count: ${focusCount()}`}
        </Text>
        <Text testID="label-object-focus-count" class="text-sm font-medium text-foreground">
          {`Object focus count: ${objectFocusCount()}`}
        </Text>
        <Text testID="label-palette" class="text-sm font-medium text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        <View class="gap-1.5">
          <Label testID="label-static" accessibilityLabel="Static label">
            Username
          </Label>
        </View>

        <View class="gap-1.5">
          <Label
            testID="label-for-input"
            targetRef={() => targetInputRef}
            onPress={() => pressCount.update((n) => n + 1)}
          >
            Email address
          </Label>
          <BaseInput
            ref={(el) => {
              targetInputRef = el;
            }}
            testID="label-target-input"
            placeholder="you@example.com"
            onFocus={() => focusCount.update((n) => n + 1)}
            class="h-10 w-full rounded-(--radius) border-2 border-border bg-secondary px-3 py-2 text-sm text-foreground"
          />
        </View>

        <View class="gap-1.5">
          <Label
            testID="label-object-target"
            targetRef={customTarget}
          >
            Object target label
          </Label>
        </View>

        <View class="gap-1.5">
          <Label
            testID="label-disabled"
            disabled
            targetRef={() => targetInputRef}
            onPress={() => pressCount.update((n) => n + 1)}
          >
            Disabled label
          </Label>
        </View>

        <Label
          testID="label-custom"
          class="text-destructive underline"
          style={{ opacity: 0.9 }}
        >
          Custom styled label
        </Label>

        <Button
          testID="label-palette-emerald"
          label="Switch Emerald"
          size="sm"
          variant="neutral"
          onPress={() => {
            applyPalette("emerald");
            paletteLabel.set("emerald");
          }}
        />
      </View>
    </Scroll>
  );
}

applyPalette();
mount(LabelFixture);
