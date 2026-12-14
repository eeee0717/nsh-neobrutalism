import { mount, Scroll, signal, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { Skeleton } from "nsh-neobrutalism/skeleton";
import { applyPalette } from "nsh-neobrutalism/theme";

function SkeletonFixture() {
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-5 max-w-xl">
        <View class="flex flex-row items-center gap-4">
          <Skeleton testID="skeleton-avatar" class="size-12 rounded-full" />
          <View class="gap-2 flex-1">
            <Skeleton testID="skeleton-line-1" class="h-4 w-56" />
            <Skeleton testID="skeleton-line-2" class="h-4 w-40" />
          </View>
        </View>

        <Skeleton
          testID="skeleton-exposed"
          accessibilityElementsHidden={false}
          accessibilityLabel="Loading content"
          class="h-24 w-full bg-primary"
        />

        <Button
          testID="skeleton-palette-violet"
          label={`Palette: ${paletteLabel()}`}
          variant="neutral"
          size="sm"
          onPress={() => {
            applyPalette("violet");
            paletteLabel.set("violet");
          }}
        />
      </View>
    </Scroll>
  );
}

applyPalette();
mount(SkeletonFixture);
