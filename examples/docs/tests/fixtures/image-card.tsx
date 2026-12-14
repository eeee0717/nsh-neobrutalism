import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { ImageCard } from "nsh-neobrutalism/image-card";
import { applyPalette } from "nsh-neobrutalism/theme";

const SAMPLE_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#FFDC58"/><circle cx="200" cy="150" r="68" fill="#5294FF" stroke="#000000" stroke-width="8"/></svg>',
  );

function ImageCardFixture() {
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-6 max-w-xl">
        <View class="flex flex-row flex-wrap items-start gap-6">
          <ImageCard
            testID="image-card-url"
            class="w-64"
            imageUrl={SAMPLE_SVG}
            caption="Neobrutalism Card"
          />

          <ImageCard
            testID="image-card-custom"
            class="w-64"
            src={SAMPLE_SVG}
            alt="Geometric shape preview"
            imageClass="opacity-95"
            captionClass="bg-secondary"
            caption={
              <Text class="text-sm font-bold text-foreground">
                Custom JSX Caption
              </Text>
            }
          />
        </View>

        <View class="flex flex-row gap-3">
          <Button
            testID="image-card-palette-rose"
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
mount(ImageCardFixture);
