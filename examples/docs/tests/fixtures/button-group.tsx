import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "nsh-neobrutalism/button-group";
import { applyPalette } from "nsh-neobrutalism/theme";

function ButtonGroupFixture() {
  const lastAction = signal("none");
  const pressCount = signal(0);
  const rtl = signal(false);
  const paletteLabel = signal("green");

  const trigger = (name: string) => {
    lastAction.set(name);
    pressCount.update((n) => n + 1);
  };

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-5 max-w-xl">
        <Text testID="bg-log" class="text-sm font-bold text-foreground">
          {`Last: ${lastAction()} (${pressCount()})`}
        </Text>
        <Text testID="bg-palette" class="text-sm font-medium text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        {/* Horizontal ButtonGroup with buttons, separator, and ButtonGroupText */}
        <ButtonGroup
          testID="bg-horizontal"
          accessibilityLabel="Alignment actions"
          style={{ direction: rtl() ? "rtl" : "ltr" }}
        >
          <ButtonGroupText testID="bg-text-prefix">Align</ButtonGroupText>
          <ButtonGroupSeparator testID="bg-sep-h1" />
          <Button
            testID="bg-btn-left"
            label="Left"
            onPress={() => trigger("left")}
          />
          <ButtonGroupSeparator testID="bg-sep-h2" />
          <Button
            testID="bg-btn-center"
            label="Center"
            variant="neutral"
            onPress={() => trigger("center")}
          />
          <ButtonGroupSeparator testID="bg-sep-h3" />
          <Button
            testID="bg-btn-disabled"
            label="Locked"
            disabled
            onPress={() => trigger("disabled")}
          />
        </ButtonGroup>

        {/* Vertical ButtonGroup with perpendicular horizontal separator */}
        <ButtonGroup
          testID="bg-vertical"
          orientation="vertical"
          accessibilityLabel="Vertical actions"
        >
          <Button
            testID="bg-btn-top"
            label="Top"
            onPress={() => trigger("top")}
          />
          <ButtonGroupSeparator testID="bg-sep-v1" />
          <Button
            testID="bg-btn-bottom"
            label="Bottom"
            variant="neutral"
            onPress={() => trigger("bottom")}
          />
        </ButtonGroup>

        {/* Nested sub-groups */}
        <ButtonGroup testID="bg-nested" accessibilityLabel="Nested pagination">
          <ButtonGroup testID="bg-nested-left" accessibilityLabel="Previous controls">
            <Button
              testID="bg-btn-prev"
              label="Prev"
              size="sm"
              onPress={() => trigger("prev")}
            />
          </ButtonGroup>
          <ButtonGroupSeparator testID="bg-sep-nested" />
          <ButtonGroup testID="bg-nested-right" accessibilityLabel="Page controls">
            <Button
              testID="bg-btn-1"
              label="1"
              size="sm"
              variant="neutral"
              onPress={() => trigger("page-1")}
            />
            <ButtonGroupSeparator />
            <Button
              testID="bg-btn-2"
              label="2"
              size="sm"
              onPress={() => trigger("page-2")}
            />
          </ButtonGroup>
        </ButtonGroup>

        <View class="flex flex-row gap-3">
          <Button
            testID="bg-toggle-rtl"
            label={rtl() ? "RTL: On" : "RTL: Off"}
            size="sm"
            variant="neutral"
            onPress={() => rtl.update((v) => !v)}
          />
          <Button
            testID="bg-palette-emerald"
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
mount(ButtonGroupFixture);
