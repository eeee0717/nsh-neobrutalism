import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Sparkles } from "nsh-icon-lucide";
import { Badge } from "nsh-neobrutalism/badge";
import { Button } from "nsh-neobrutalism/button";
import { applyPalette } from "nsh-neobrutalism/theme";

function BadgeFixture() {
  const pressCount = signal(0);
  const openedHref = signal("none");
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-xl">
        <Text testID="badge-press-count" class="text-sm font-bold text-foreground">
          {`Press count: ${pressCount()}`}
        </Text>
        <Text testID="badge-opened-href" class="text-sm font-medium text-foreground">
          {`Opened: ${openedHref()}`}
        </Text>

        <View class="flex flex-row flex-wrap items-center gap-3">
          <Badge testID="badge-default">Default</Badge>
          <Badge testID="badge-neutral" variant="neutral">
            Neutral
          </Badge>
          <Badge testID="badge-icon">
            <Icon icon={Sparkles} size={12} />
            <Text>Featured</Text>
          </Badge>
          <Badge
            testID="badge-custom"
            accessibilityLabel="Custom badge"
            class="bg-destructive text-foreground px-4"
          >
            Override
          </Badge>
        </View>

        <View class="flex flex-row flex-wrap items-center gap-3">
          <Badge
            testID="badge-btn"
            onPress={() => pressCount.update((n) => n + 1)}
          >
            Interactive Button
          </Badge>
          <Badge
            testID="badge-btn-disabled"
            disabled
            onPress={() => pressCount.update((n) => n + 1)}
          >
            Disabled Button
          </Badge>
          <Badge
            testID="badge-link"
            variant="neutral"
            href="https://neobrutalism.dev"
            openWith="app"
            onOpen={({ href }) => openedHref.set(href)}
            onPress={() => pressCount.update((n) => n + 1)}
          >
            Docs Link
          </Badge>
        </View>

        <Button
          testID="badge-palette-amber"
          label={`Palette: ${paletteLabel()}`}
          variant="neutral"
          size="sm"
          onPress={() => {
            applyPalette("amber");
            paletteLabel.set("amber");
          }}
        />
      </View>
    </Scroll>
  );
}

applyPalette();
mount(BadgeFixture);
