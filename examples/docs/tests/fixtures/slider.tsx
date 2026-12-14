import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { Slider, type SliderValue } from "nsh-neobrutalism/slider";
import { applyPalette } from "nsh-neobrutalism/theme";

function SliderFixture() {
  const controlled = signal<SliderValue>(25);
  const rangeVal = signal<SliderValue>([20, 75]);
  const lastEnd = signal<string>("none");
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-6 max-w-xl">
        <Text testID="palette-label" class="text-sm text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>
        <Text testID="controlled-readout" class="text-sm font-bold text-foreground">
          {`Controlled: ${String(controlled())}`}
        </Text>
        <Text testID="range-readout" class="text-sm font-bold text-foreground">
          {`Range: ${Array.isArray(rangeVal()) ? (rangeVal() as [number, number]).join("-") : String(rangeVal())}`}
        </Text>
        <Text testID="end-readout" class="text-sm text-foreground">
          {`End: ${lastEnd()}`}
        </Text>

        {/* Uncontrolled single slider */}
        <Slider
          testID="slider-uncontrolled"
          defaultValue={40}
          min={0}
          max={100}
          step={5}
          accessibilityLabel="Volume"
        />

        {/* Controlled single slider with min/max/step */}
        <Slider
          testID="slider-controlled"
          value={controlled()}
          min={0}
          max={100}
          step={5}
          accessibilityLabel="Brightness"
          onChange={({ value }) => controlled.set(value)}
          onChangeEnd={({ value }) => lastEnd.set(String(value))}
        />

        {/* Two-thumb range slider */}
        <Slider
          testID="slider-range"
          value={rangeVal()}
          min={0}
          max={100}
          step={5}
          accessibilityLabel="Max price"
          startAccessibilityLabel="Min price"
          onChange={({ value }) => rangeVal.set(value)}
        />

        {/* Disabled slider */}
        <Slider
          testID="slider-disabled"
          defaultValue={50}
          disabled
          accessibilityLabel="Locked level"
        />

        {/* Vertical slider & custom thumb */}
        <View class="flex flex-row items-center gap-6">
          <Slider
            testID="slider-vertical"
            orientation="vertical"
            defaultValue={60}
            min={0}
            max={100}
            step={10}
            accessibilityLabel="Vertical gain"
          />
          <Slider
            testID="slider-custom-thumb"
            class="flex-1"
            defaultValue={50}
            accessibilityLabel="Custom thumb"
            renderThumb={() => (
              <View class="size-2 rounded-full bg-primary" />
            )}
          />
        </View>

        <View class="flex flex-row flex-wrap gap-3">
          <Button
            testID="btn-reset-controlled"
            label="Reset 25"
            size="sm"
            onPress={() => controlled.set(25)}
          />
          <Button
            testID="btn-palette-emerald"
            label="Emerald"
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
mount(SliderFixture);
