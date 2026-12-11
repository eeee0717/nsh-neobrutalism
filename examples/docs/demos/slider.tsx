import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Slider,
  type SliderValue,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Slider` covering single-value, two-thumb range, vertical orientation, and disabled states. */
export function SliderDemo() {
  const volume = signal<SliderValue>(50);
  const priceRange = signal<SliderValue>([20, 80]);
  const verticalGain = signal<SliderValue>(60);

  return (
    <View testID="demo-slider" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Single &amp; Range Sliders</CardTitle>
          <CardDescription>
            Continuous or stepped single-thumb and two-thumb range selection with pointer drag and keyboard stepping.
          </CardDescription>
        </CardHeader>

        <CardContent class="gap-5">
          <View class="gap-1.5">
            <View class="flex flex-row items-center justify-between">
              <Text class="text-sm font-bold text-foreground">Volume</Text>
              <Text testID="demo-slider-volume" class="text-sm font-medium text-foreground">
                {`${String(volume())}%`}
              </Text>
            </View>
            <Slider
              testID="demo-slider-single"
              value={volume()}
              min={0}
              max={100}
              step={5}
              accessibilityLabel="Volume"
              onChange={({ value }) => volume.set(value)}
            />
          </View>

          <View class="gap-1.5">
            <View class="flex flex-row items-center justify-between">
              <Text class="text-sm font-bold text-foreground">Price Range</Text>
              <Text testID="demo-slider-range-value" class="text-sm font-medium text-foreground">
                {Array.isArray(priceRange())
                  ? `$${(priceRange() as [number, number])[0]} – $${(priceRange() as [number, number])[1]}`
                  : String(priceRange())}
              </Text>
            </View>
            <Slider
              testID="demo-slider-range"
              value={priceRange()}
              min={0}
              max={100}
              step={5}
              accessibilityLabel="Maximum price"
              startAccessibilityLabel="Minimum price"
              onChange={({ value }) => priceRange.set(value)}
            />
          </View>

          <View class="gap-1.5">
            <Text class="text-sm font-bold text-foreground">Disabled</Text>
            <Slider
              testID="demo-slider-disabled"
              defaultValue={40}
              disabled
              accessibilityLabel="Locked slider"
            />
          </View>
        </CardContent>

        <CardFooter>
          <Button
            testID="demo-slider-reset"
            label="Reset Sliders"
            size="sm"
            variant="neutral"
            onPress={() => {
              volume.set(50);
              priceRange.set([20, 80]);
              verticalGain.set(60);
            }}
          />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vertical Orientation</CardTitle>
          <CardDescription>
            Maps orientation="vertical" onto nsh/base axis with thumb and focus-ring clearance.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="flex flex-row items-center gap-6">
            <Slider
              testID="demo-slider-vertical"
              orientation="vertical"
              value={verticalGain()}
              min={0}
              max={100}
              step={10}
              accessibilityLabel="Vertical gain"
              onChange={({ value }) => verticalGain.set(value)}
            />
            <Text testID="demo-slider-vertical-value" class="text-sm font-bold text-foreground">
              {`Gain: ${String(verticalGain())} dB`}
            </Text>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
