import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { RefreshCw } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import { Spinner } from "nsh-neobrutalism/spinner";
import { applyPalette } from "nsh-neobrutalism/theme";
import InButton from "../../samples/spinner/in-button";
import WithBadge from "../../samples/spinner/with-badge";

function SpinnerFixture() {
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-6 max-w-xl">
        <View class="flex flex-row items-center gap-6">
          <Spinner testID="spinner-sm" size="sm" />
          <Spinner testID="spinner-default" />
          <Spinner testID="spinner-md" size="md" />
          <Spinner testID="spinner-lg" size="lg" />
        </View>

        <View class="flex flex-row items-center gap-6">
          <View class="rounded-(--radius) border-2 border-border bg-primary p-3">
            <Spinner
              testID="spinner-primary-surface"
              class="text-primary-foreground"
              accessibilityLabel="Syncing workspace"
            />
          </View>

          <Spinner
            testID="spinner-tinted"
            size="lg"
            class="text-primary"
            accessibilityLabel="Loading palette accent"
          />

          <Spinner
            testID="spinner-destructive"
            class="text-destructive"
            accessibilityLabel="Retrying failed request"
          />

          <View class="text-destructive">
            <Spinner
              testID="spinner-inherited-color"
              accessibilityLabel="Inherited color spinner"
            />
          </View>
        </View>

        <View class="flex flex-row items-center gap-6">
          <Spinner
            testID="spinner-custom-icon"
            size="lg"
            accessibilityLabel="Refreshing feed"
            icon={
              <View testID="spinner-custom-glyph" class="items-center justify-center">
                <Icon icon={RefreshCw} size={28} class="animate-spin" />
              </View>
            }
          />

          <Spinner
            testID="spinner-custom-text-icon"
            accessibilityLabel="Waiting"
            icon={<Text testID="spinner-text-glyph">WAIT</Text>}
          />

          <Spinner
            testID="spinner-not-busy"
            accessibilityLabel="Idle indicator"
            accessibilityState={{ busy: false }}
          />
        </View>

        <View testID="spinner-in-button">
          <InButton />
        </View>
        <View testID="spinner-with-badge">
          <WithBadge />
        </View>

        <View class="flex flex-row items-center gap-3">
          <Button
            testID="spinner-palette-emerald"
            label={`Palette: ${paletteLabel()}`}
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
mount(SpinnerFixture);
