import { mount, Scroll, signal, Text, View } from "nsh";
import {
  applyPalette,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  colorModes,
  colors,
  DEFAULT_COLOR_MODE,
  DEFAULT_COLOR_NAME,
  type ColorMode,
} from "nsh-neobrutalism";

function App() {
  const count = signal(0);
  const mode = signal<ColorMode>(DEFAULT_COLOR_MODE);
  const paletteName = signal<string>(DEFAULT_COLOR_NAME);

  const selectMode = (nextMode: ColorMode) => {
    mode.set(nextMode);
    const available = colors[nextMode];
    const nextPalette =
      available.find((p) => p.name === paletteName())?.name ?? available[0].name;
    paletteName.set(nextPalette);
    applyPalette(nextPalette, nextMode);
  };

  const selectPalette = (name: string) => {
    paletteName.set(name);
    applyPalette(name, mode());
  };

  return (
    <Scroll class="flex-1 bg-secondary pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">
      <View class="p-6 gap-6 max-w-2xl w-full self-center">
        <View class="gap-3">
          <Text class="text-2xl font-bold text-foreground">
            NSH Neobrutalism
          </Text>
          <Text class="text-sm font-medium text-foreground">
            {`Palette: ${mode()} / ${paletteName()}`}
          </Text>

          <View class="flex flex-row flex-wrap gap-2">
            {colorModes.map((item) => (
              <Button
                label={item.label}
                size="sm"
                variant={mode() === item.value ? "default" : "neutral"}
                onPress={() => selectMode(item.value)}
              />
            ))}
          </View>

          <View class="flex flex-row flex-wrap gap-2">
            {colors[mode()].map((palette) => (
              <Button
                label={palette.name}
                size="xs"
                variant={paletteName() === palette.name ? "default" : "neutral"}
                onPress={() => selectPalette(palette.name)}
              />
            ))}
          </View>
        </View>

        <Card>
          <CardHeader class="flex-row items-start justify-between">
            <View class="gap-1.5 flex-1">
              <CardTitle>Button Variants & Sizes</CardTitle>
              <CardDescription>
                Ported from ekmas/neobrutalism-components over nsh/base.
              </CardDescription>
            </View>
            <CardAction>
              <Button
                label="Reset"
                size="xs"
                variant="neutral"
                onPress={() => count.set(0)}
              />
            </CardAction>
          </CardHeader>

          <CardContent>
            <Text class="text-base font-bold text-foreground">
              {`Pressed count: ${count()}`}
            </Text>

            <View class="flex flex-row flex-wrap gap-3">
              <Button
                label="Default"
                variant="default"
                onPress={() => count.update((n) => n + 1)}
              />
              <Button
                label="Neutral"
                variant="neutral"
                onPress={() => count.update((n) => n + 1)}
              />
              <Button
                label="No Shadow"
                variant="noShadow"
                onPress={() => count.update((n) => n + 1)}
              />
              <Button
                label="Reverse"
                variant="reverse"
                onPress={() => count.update((n) => n + 1)}
              />
              <Button label="Disabled" disabled />
            </View>

            <View class="flex flex-row flex-wrap items-center gap-3 pt-1">
              <Button
                label="XS"
                size="xs"
                onPress={() => count.update((n) => n + 1)}
              />
              <Button
                label="SM"
                size="sm"
                onPress={() => count.update((n) => n + 1)}
              />
              <Button
                label="Default Size"
                size="default"
                onPress={() => count.update((n) => n + 1)}
              />
              <Button
                label="LG"
                size="lg"
                onPress={() => count.update((n) => n + 1)}
              />
              <Button
                label="+"
                size="icon"
                accessibilityLabel="Increment"
                onPress={() => count.update((n) => n + 1)}
              />
            </View>
          </CardContent>

          <CardFooter>
            <Button
              label="Reset Counter"
              variant="neutral"
              size="sm"
              onPress={() => count.set(0)}
            />
          </CardFooter>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardTitle>Compact Card (size="sm")</CardTitle>
            <CardDescription>
              Uses tighter gap-4, py-4, and px-4 spacing matching upstream Card.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Text class="text-sm text-foreground">
              Light-only border-2, 4px hard offset shadow, and 5px radius-base.
            </Text>
          </CardContent>
          <CardFooter>
            <Button
              label="Compact Action"
              size="sm"
              onPress={() => count.update((n) => n + 1)}
            />
          </CardFooter>
        </Card>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(App);
