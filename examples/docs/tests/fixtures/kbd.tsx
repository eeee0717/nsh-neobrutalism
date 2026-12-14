import { mount, Scroll, signal, View } from "nsh";
import { Icon } from "nsh-icon";
import { Terminal } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import { Kbd, KbdGroup } from "nsh-neobrutalism/kbd";
import { applyPalette } from "nsh-neobrutalism/theme";

function KbdFixture() {
  const rtl = signal(false);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-background p-6">
      <View class="gap-6 max-w-xl" style={{ direction: rtl() ? "rtl" : "ltr" }}>
        <View class="flex flex-row items-center gap-4">
          <Kbd testID="kbd-default" accessibilityLabel="Command key">
            ⌘
          </Kbd>

          <Kbd testID="kbd-inverted" variant="inverted" accessibilityLabel="Escape key">
            Esc
          </Kbd>

          <Kbd testID="kbd-with-icon" accessibilityLabel="Terminal shortcut">
            <Icon icon={Terminal} size={12} />
            K
          </Kbd>

          <Kbd
            testID="kbd-custom"
            class="bg-primary text-primary-foreground"
            accessibilityLabel="Custom key"
          >
            Enter
          </Kbd>
        </View>

        <KbdGroup testID="kbd-group" accessibilityLabel="Shortcut group">
          <Kbd testID="kbd-group-first">⌘</Kbd>
          <Kbd testID="kbd-group-second">Shift</Kbd>
          <Kbd testID="kbd-group-third">P</Kbd>
        </KbdGroup>

        <View class="flex flex-row gap-3">
          <Button
            testID="kbd-toggle-rtl"
            label={`RTL: ${rtl() ? "On" : "Off"}`}
            size="sm"
            variant="neutral"
            onPress={() => rtl.update((v) => !v)}
          />
          <Button
            testID="kbd-palette-rose"
            label={`Palette: ${paletteLabel()}`}
            size="sm"
            onPress={() => {
              applyPalette("rose");
              paletteLabel.set("rose");
            }}
          />
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(KbdFixture);
