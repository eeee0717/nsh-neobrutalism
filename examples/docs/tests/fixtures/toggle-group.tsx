import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import {
  Bold,
  Italic,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignStart,
  Underline,
} from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import { applyPalette } from "nsh-neobrutalism/theme";
import { ToggleGroup, ToggleGroupItem } from "nsh-neobrutalism/toggle-group";

function ToggleGroupFixture() {
  const singleVal = signal("center");
  const multiVal = signal<string[]>(["bold"]);
  const vertVal = signal("top");
  const rtl = signal(false);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-5 max-w-xl">
        <Text testID="tgg-log" class="text-sm font-bold text-foreground">
          {`Single: ${singleVal() || "none"} | Multiple: ${multiVal().join(",") || "none"} | Vertical: ${vertVal() || "none"}`}
        </Text>
        <Text testID="tgg-palette" class="text-sm font-medium text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        {/* Uncontrolled single-selection joined ToggleGroup */}
        <ToggleGroup
          testID="tgg-single"
          type="single"
          defaultValue="center"
          variant="outline"
          accessibilityLabel="Text alignment"
          style={{ direction: rtl() ? "rtl" : "ltr" }}
          onValueChange={(next) => singleVal.set(next)}
        >
          <ToggleGroupItem testID="tgg-s-left" value="left" accessibilityLabel="Align left">
            <Icon icon={TextAlignStart} size={16} />
          </ToggleGroupItem>
          <ToggleGroupItem testID="tgg-s-center" value="center" accessibilityLabel="Align center">
            <Icon icon={TextAlignCenter} size={16} />
          </ToggleGroupItem>
          <ToggleGroupItem testID="tgg-s-disabled" value="justify" disabled accessibilityLabel="Justify">
            Justify
          </ToggleGroupItem>
          <ToggleGroupItem testID="tgg-s-right" value="right" accessibilityLabel="Align right">
            <Icon icon={TextAlignEnd} size={16} />
          </ToggleGroupItem>
        </ToggleGroup>

        {/* Controlled multiple-selection spaced ToggleGroup */}
        <ToggleGroup
          testID="tgg-multiple"
          type="multiple"
          variant="outline"
          size="sm"
          spacing={8}
          value={multiVal()}
          onValueChange={(next) => multiVal.set(next)}
          accessibilityLabel="Text formatting"
        >
          <ToggleGroupItem testID="tgg-m-bold" value="bold" accessibilityLabel="Bold">
            <Icon icon={Bold} size={16} />
            Bold
          </ToggleGroupItem>
          <ToggleGroupItem testID="tgg-m-italic" value="italic" accessibilityLabel="Italic">
            <Icon icon={Italic} size={16} />
            Italic
          </ToggleGroupItem>
          <ToggleGroupItem testID="tgg-m-underline" value="underline" size="lg" accessibilityLabel="Underline">
            <Icon icon={Underline} size={16} />
            Underline
          </ToggleGroupItem>
        </ToggleGroup>

        {/* Vertical ToggleGroup */}
        <ToggleGroup
          testID="tgg-vertical"
          type="single"
          orientation="vertical"
          variant="outline"
          value={vertVal()}
          onValueChange={(next) => vertVal.set(next)}
          accessibilityLabel="Vertical layout options"
        >
          <ToggleGroupItem testID="tgg-v-top" value="top">
            Top
          </ToggleGroupItem>
          <ToggleGroupItem testID="tgg-v-middle" value="middle">
            Middle
          </ToggleGroupItem>
          <ToggleGroupItem testID="tgg-v-bottom" value="bottom">
            Bottom
          </ToggleGroupItem>
        </ToggleGroup>

        {/* Group-level disabled */}
        <ToggleGroup
          testID="tgg-group-disabled"
          type="single"
          defaultValue="a"
          disabled
          accessibilityLabel="Disabled group"
        >
          <ToggleGroupItem testID="tgg-gd-a" value="a">
            Alpha
          </ToggleGroupItem>
          <ToggleGroupItem testID="tgg-gd-b" value="b">
            Beta
          </ToggleGroupItem>
        </ToggleGroup>

        <View class="flex flex-row flex-wrap gap-3">
          <Button
            testID="tgg-clear-multi"
            label="Clear Multiple"
            size="sm"
            variant="neutral"
            onPress={() => multiVal.set([])}
          />
          <Button
            testID="tgg-toggle-rtl"
            label={rtl() ? "RTL: On" : "RTL: Off"}
            size="sm"
            variant="neutral"
            onPress={() => rtl.update((v) => !v)}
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
mount(ToggleGroupFixture);
