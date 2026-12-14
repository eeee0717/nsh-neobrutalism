import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Bookmark, Italic } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import { applyPalette } from "nsh-neobrutalism/theme";
import { Toggle } from "nsh-neobrutalism/toggle";

function ToggleFixture() {
  const uncontrolledState = signal(false);
  const controlledPressed = signal(true);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-5 max-w-xl">
        <Text testID="tg-log" class="text-sm font-bold text-foreground">
          {`Uncontrolled: ${uncontrolledState()} | Controlled: ${controlledPressed()}`}
        </Text>
        <Text testID="tg-palette" class="text-sm font-medium text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        {/* Variants & controlled/uncontrolled */}
        <View class="flex flex-row flex-wrap items-center gap-4">
          <Toggle
            testID="tg-uncontrolled"
            accessibilityLabel="Toggle bold"
            onChange={(e) => uncontrolledState.set(e.pressed)}
          >
            <Icon icon={Bold} size={16} />
          </Toggle>

          <Toggle
            testID="tg-default-pressed"
            defaultPressed
            variant="outline"
            accessibilityLabel="Bookmark item"
          >
            <Icon icon={Bookmark} size={16} />
            Bookmark
          </Toggle>

          <Toggle
            testID="tg-controlled"
            variant="outline"
            pressed={controlledPressed()}
            onChange={(e) => controlledPressed.set(e.pressed)}
          >
            <Icon icon={Italic} size={16} />
            Italic
          </Toggle>

          <Toggle testID="tg-disabled" disabled variant="outline" defaultPressed>
            Disabled
          </Toggle>
        </View>

        {/* Size presets */}
        <View class="flex flex-row flex-wrap items-center gap-4">
          <Toggle testID="tg-size-sm" size="sm" variant="outline">
            Small
          </Toggle>
          <Toggle testID="tg-size-default" size="default" variant="outline">
            Default
          </Toggle>
          <Toggle testID="tg-size-lg" size="lg" variant="outline">
            Large
          </Toggle>
        </View>

        {/* HitSlop */}
        <View class="flex flex-row items-center gap-4">
          <Toggle testID="tg-hitslop" hitSlop={8} variant="default" accessibilityLabel="Compact toggle">
            Compact
          </Toggle>
        </View>

        <View class="flex flex-row gap-3">
          <Button
            testID="tg-ctrl-reset"
            label="Force Controlled False"
            size="sm"
            variant="neutral"
            onPress={() => controlledPressed.set(false)}
          />
          <Button
            testID="btn-palette-emerald"
            label="Switch Emerald"
            size="sm"
            variant="neutral"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          />
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(ToggleFixture);
