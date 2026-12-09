import { Text, View } from "nsh";
import { ImageCard } from "nsh-neobrutalism";

const DEMO_SVG_BLUE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#FFDC58"/><circle cx="150" cy="150" r="68" fill="#5294FF" stroke="#000000" stroke-width="8"/><rect x="210" y="90" width="115" height="115" fill="#FF6B6B" stroke="#000000" stroke-width="8"/></svg>',
  );

const DEMO_SVG_GRID =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#C4B5FD"/><path d="M0 100 H400 M0 200 H400 M100 0 V300 M200 0 V300 M300 0 V300" stroke="#000000" stroke-width="6"/><polygon points="200,50 310,240 90,240" fill="#4ADE80" stroke="#000000" stroke-width="8"/></svg>',
  );

/** Isolated showcase demo for `ImageCard` covering `aspect-[4/3]` clipping and caption strips. */
export function ImageCardDemo() {
  return (
    <View testID="demo-image-card" class="flex flex-row flex-wrap items-start gap-6">
      <ImageCard
        class="w-64"
        imageUrl={DEMO_SVG_BLUE}
        caption="Neobrutalist Geometry"
      />
      <ImageCard
        class="w-64"
        src={DEMO_SVG_GRID}
        alt="Geometric grid poster"
        captionClass="bg-secondary"
        caption={
          <Text class="text-sm font-bold text-foreground">
            Custom Caption Strip
          </Text>
        }
      />
    </View>
  );
}
