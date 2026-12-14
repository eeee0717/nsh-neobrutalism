import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { applyPalette } from "nsh-neobrutalism/theme";

function ButtonFixture() {
  const count = signal(0);
  const paletteLabel = signal("green");

  const increment = () => count.update((n) => n + 1);

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-xl">
        <Text testID="press-count" class="text-base font-bold text-foreground">
          {`Count: ${count()}`}
        </Text>
        <Text testID="palette-label" class="text-sm text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        <View class="flex flex-row flex-wrap gap-3">
          <Button
            testID="btn-default"
            label="Default"
            variant="default"
            onPress={increment}
          />
          <Button
            testID="btn-neutral"
            label="Neutral"
            variant="neutral"
            onPress={increment}
          />
          <Button
            testID="btn-no-shadow"
            label="No Shadow"
            variant="noShadow"
            onPress={increment}
          />
          <Button
            testID="btn-reverse"
            label="Reverse"
            variant="reverse"
            onPress={increment}
          />
          <Button
            testID="btn-disabled"
            label="Disabled"
            disabled
            onPress={increment}
          />
        </View>

        <View class="flex flex-row flex-wrap items-center gap-3">
          <Button testID="btn-xs" label="XS" size="xs" onPress={increment} />
          <Button testID="btn-sm" label="SM" size="sm" onPress={increment} />
          <Button testID="btn-lg" label="LG" size="lg" onPress={increment} />
          <Button
            testID="btn-icon"
            label="+"
            size="icon"
            accessibilityLabel="Add item"
            onPress={increment}
          />
          <Button
            testID="btn-icon-xs"
            label="x"
            size="icon-xs"
            accessibilityLabel="Mini icon"
            onPress={increment}
          />
          <Button
            testID="btn-icon-sm"
            label="s"
            size="icon-sm"
            accessibilityLabel="Small icon"
            onPress={increment}
          />
          <Button
            testID="btn-icon-lg"
            label="L"
            size="icon-lg"
            accessibilityLabel="Large icon"
            onPress={increment}
          />
        </View>

        <View class="flex flex-row flex-wrap gap-3">
          <Button
            testID="btn-custom"
            class="bg-destructive"
            style={{ opacity: 0.9 }}
            onPress={increment}
          >
            <Text>Custom Child</Text>
          </Button>
          <Button
            testID="btn-palette-emerald"
            label="Switch Emerald"
            variant="neutral"
            size="sm"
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
mount(ButtonFixture);
