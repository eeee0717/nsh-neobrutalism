import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Bookmark, Italic, Underline } from "nsh-icon-lucide";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Toggle,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Toggle` covering variants, sizes, controlled/uncontrolled state, and disabled toggles. */
export function ToggleDemo() {
  const pinned = signal(true);

  return (
    <View testID="demo-toggle" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Variants & State</CardTitle>
          <CardDescription>
            Two-state Neobrutalist toggle buttons with default/outline variants, uncontrolled defaultPressed, and controlled pressed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row flex-wrap items-center gap-4">
            <Toggle defaultPressed accessibilityLabel="Toggle bold">
              <Icon icon={Bold} size={16} />
            </Toggle>

            <Toggle variant="outline" accessibilityLabel="Toggle italic">
              <Icon icon={Italic} size={16} />
              Italic
            </Toggle>

            <Toggle
              variant="outline"
              pressed={pinned()}
              onChange={({ pressed }) => pinned.set(pressed)}
              accessibilityLabel="Pin item"
            >
              <Icon icon={Bookmark} size={16} />
              {pinned() ? "Pinned" : "Pin"}
            </Toggle>

            <Toggle variant="outline" disabled defaultPressed>
              <Icon icon={Underline} size={16} />
              Disabled
            </Toggle>
          </View>

          <Text class="text-xs font-medium text-foreground">
            {`Controlled pinned state: ${pinned()}`}
          </Text>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Toggle Sizes</CardTitle>
          <CardDescription>
            Supports sm, default, and lg button heights with scoped 150ms press displacement.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row flex-wrap items-center gap-4">
            <Toggle size="sm" variant="outline">
              Small
            </Toggle>
            <Toggle size="default" variant="outline" defaultPressed>
              Default
            </Toggle>
            <Toggle size="lg" variant="outline">
              Large
            </Toggle>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
