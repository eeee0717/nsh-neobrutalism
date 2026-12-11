import { Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Terminal } from "nsh-icon-lucide";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Kbd,
  KbdGroup,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Kbd` and `KbdGroup` covering variants, icons, and shortcuts. */
export function KbdDemo() {
  return (
    <View testID="demo-kbd" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Keyboard Key Variants</CardTitle>
          <CardDescription>
            Monospace keycaps with role="keyboardkey" in default and inverted contrast variants.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row flex-wrap items-center gap-3">
            <Kbd>⌘</Kbd>
            <Kbd>Shift</Kbd>
            <Kbd>⌥</Kbd>
            <Kbd>Ctrl</Kbd>
            <Kbd variant="inverted">Esc</Kbd>
            <Kbd variant="inverted">Return</Kbd>
            <Kbd>
              <Icon icon={Terminal} size={12} />
              K
            </Kbd>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Grouped Key Combinations</CardTitle>
          <CardDescription>
            KbdGroup arranges multiple Kbd badges horizontally and respects native RTL direction.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="gap-3">
            <View class="flex flex-row flex-wrap items-center gap-2">
              <Text class="text-sm font-medium text-foreground">Command Palette:</Text>
              <KbdGroup>
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
              </KbdGroup>
            </View>
            <View class="flex flex-row flex-wrap items-center gap-2">
              <Text class="text-sm font-medium text-foreground">Save & Format:</Text>
              <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Text class="text-xs font-bold text-foreground">+</Text>
                <Kbd>Shift</Kbd>
                <Text class="text-xs font-bold text-foreground">+</Text>
                <Kbd>S</Kbd>
              </KbdGroup>
            </View>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
