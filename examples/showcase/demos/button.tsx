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

/** Isolated showcase demo for `Button` covering all 4 variants, 8 sizes, disabled, icon-only, and press counter. */
export function ButtonDemo() {
  const count = signal(0);
  const increment = () => count.update((n) => n + 1);

  return (
    <View testID="demo-button" class="gap-6">
      <Card>
        <CardHeader class="flex-row items-start justify-between">
          <View class="gap-1.5 flex-1">
            <CardTitle>Button Variants & Interactive Counter</CardTitle>
            <CardDescription>
              All 4 Neobrutalism variants, disabled state, and scoped 150ms displacement transitions.
            </CardDescription>
          </View>
          <CardAction>
            <Button
              testID="demo-btn-reset-top"
              label="Reset"
              size="xs"
              variant="neutral"
              onPress={() => count.set(0)}
            />
          </CardAction>
        </CardHeader>

        <CardContent>
          <Text testID="demo-btn-count" class="text-base font-bold text-foreground">
            {`Pressed count: ${count()}`}
          </Text>

          <View class="flex flex-row flex-wrap gap-3">
            <Button
              testID="demo-btn-default"
              label="Default"
              variant="default"
              onPress={increment}
            />
            <Button
              testID="demo-btn-neutral"
              label="Neutral"
              variant="neutral"
              onPress={increment}
            />
            <Button
              testID="demo-btn-no-shadow"
              label="No Shadow"
              variant="noShadow"
              onPress={increment}
            />
            <Button
              testID="demo-btn-reverse"
              label="Reverse"
              variant="reverse"
              onPress={increment}
            />
            <Button
              testID="demo-btn-disabled"
              label="Disabled"
              disabled
              onPress={increment}
            />
          </View>
        </CardContent>

        <CardFooter>
          <Button
            testID="demo-btn-reset"
            label="Reset Counter"
            variant="neutral"
            size="sm"
            onPress={() => count.set(0)}
          />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All 8 Button Sizes</CardTitle>
          <CardDescription>
            Text sizes (xs, sm, default, lg) and square icon-only sizes (icon-xs, icon-sm, icon, icon-lg).
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="flex flex-row flex-wrap items-center gap-3">
            <Button testID="demo-btn-xs" label="XS" size="xs" onPress={increment} />
            <Button testID="demo-btn-sm" label="SM" size="sm" onPress={increment} />
            <Button
              testID="demo-btn-size-default"
              label="Default Size"
              size="default"
              onPress={increment}
            />
            <Button testID="demo-btn-lg" label="LG" size="lg" onPress={increment} />
          </View>

          <View class="flex flex-row flex-wrap items-center gap-3 pt-1">
            <Button
              testID="demo-btn-icon-xs"
              label="×"
              size="icon-xs"
              accessibilityLabel="Icon XS"
              onPress={increment}
            />
            <Button
              testID="demo-btn-icon-sm"
              label="−"
              size="icon-sm"
              accessibilityLabel="Icon SM"
              onPress={increment}
            />
            <Button
              testID="demo-btn-icon"
              label="+"
              size="icon"
              accessibilityLabel="Icon Default"
              onPress={increment}
            />
            <Button
              testID="demo-btn-icon-lg"
              label="★"
              size="icon-lg"
              accessibilityLabel="Icon LG"
              onPress={increment}
            />
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
