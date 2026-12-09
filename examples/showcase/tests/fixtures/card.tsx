import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism/card";
import { applyPalette } from "nsh-neobrutalism/theme";

function CardFixture() {
  const actionCount = signal(0);
  const paletteLabel = signal("blue");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-6 max-w-xl">
        <Text testID="card-action-count" class="text-sm font-bold text-foreground">
          {`Action count: ${actionCount()}`}
        </Text>

        <Card testID="card-default" accessibilityLabel="Default card">
          <CardHeader class="flex-row items-start justify-between">
            <View class="gap-1.5 flex-1">
              <CardTitle>Default Card</CardTitle>
              <CardDescription>Standard 2px border and 4px shadow.</CardDescription>
            </View>
            <CardAction>
              <Button
                testID="card-action-btn"
                label="Ping"
                size="xs"
                variant="neutral"
                onPress={() => actionCount.update((n) => n + 1)}
              />
            </CardAction>
          </CardHeader>
          <CardContent>
            <Text class="text-sm text-foreground">Default card body content.</Text>
          </CardContent>
          <CardFooter>
            <Button
              testID="card-palette-rose"
              label={`Palette: ${paletteLabel()}`}
              size="sm"
              onPress={() => {
                applyPalette("rose");
                paletteLabel.set("rose");
              }}
            />
          </CardFooter>
        </Card>

        <Card size="sm" testID="card-sm" accessibilityLabel="Compact card">
          <CardHeader>
            <CardTitle>Compact Card</CardTitle>
            <CardDescription>Compact spacing via CardSizeContext.</CardDescription>
          </CardHeader>
          <CardContent>
            <Text class="text-sm text-foreground">Compact card body content.</Text>
          </CardContent>
          <CardFooter>
            <Text class="text-xs text-foreground">Footer note</Text>
          </CardFooter>
        </Card>

        <Card
          testID="card-custom"
          accessibilityLabel="Custom card"
          class="bg-secondary shadow-none"
        >
          <CardHeader>
            <CardTitle>Override Card</CardTitle>
          </CardHeader>
          <CardContent>
            <Text class="text-sm text-foreground">Consumer class override wins.</Text>
          </CardContent>
        </Card>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(CardFixture);
