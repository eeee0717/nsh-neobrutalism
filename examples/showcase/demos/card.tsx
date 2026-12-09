import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Card` covering `default` & `sm` sizes and all compositional slots. */
export function CardDemo() {
  const saves = signal(0);

  return (
    <View testID="demo-card" class="gap-6">
      <Card>
        <CardHeader class="flex-row items-start justify-between">
          <View class="gap-1.5 flex-1">
            <CardTitle>Default Card</CardTitle>
            <CardDescription>
              Uses default spacing (gap-6, py-6, px-6) with 2px border and 4px hard offset shadow.
            </CardDescription>
          </View>
          <CardAction>
            <Button
              testID="demo-card-action"
              label="Pin"
              size="xs"
              variant="neutral"
              onPress={() => saves.update((n) => n + 1)}
            />
          </CardAction>
        </CardHeader>

        <CardContent>
          <Text testID="demo-card-saves" class="text-sm font-medium text-foreground">
            {`Saved interactions: ${saves()}`}
          </Text>
          <Text class="text-sm text-foreground">
            Compose CardHeader, CardTitle, CardDescription, CardAction, CardContent, and CardFooter cleanly.
          </Text>
        </CardContent>

        <CardFooter>
          <Button
            testID="demo-card-save"
            label="Save Draft"
            size="sm"
            onPress={() => saves.update((n) => n + 1)}
          />
          <Button
            testID="demo-card-reset"
            label="Clear"
            size="sm"
            variant="neutral"
            onPress={() => saves.set(0)}
          />
        </CardFooter>
      </Card>

      <Card size="sm">
        <CardHeader class="flex-row items-start justify-between">
          <View class="gap-1.5 flex-1">
            <CardTitle>Compact Card (size="sm")</CardTitle>
            <CardDescription>
              Propagates size="sm" via CardSizeContext for tighter gap-4, py-4, and px-4 padding.
            </CardDescription>
          </View>
          <CardAction>
            <Button
              label="Info"
              size="xs"
              variant="noShadow"
              onPress={() => saves.update((n) => n + 1)}
            />
          </CardAction>
        </CardHeader>

        <CardContent>
          <Text class="text-sm text-foreground">
            All child slots inherit compact horizontal spacing automatically.
          </Text>
        </CardContent>

        <CardFooter>
          <Button
            label="Compact Action"
            size="sm"
            onPress={() => saves.update((n) => n + 1)}
          />
        </CardFooter>
      </Card>
    </View>
  );
}
