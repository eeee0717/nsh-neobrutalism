import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import {
  Bold,
  Italic,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignStart,
  Underline,
} from "nsh-icon-lucide";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ToggleGroup,
  ToggleGroupItem,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `ToggleGroup` and `ToggleGroupItem` covering single/multiple modes, spacing, orientation, and disabled states. */
export function ToggleGroupDemo() {
  const alignment = signal("center");
  const formats = signal<string[]>(["bold", "underline"]);

  return (
    <View testID="demo-toggle-group" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Single & Multiple Selection</CardTitle>
          <CardDescription>
            WAI-ARIA toolbar roving focus supporting joined segmented bars and spaced multi-select groups.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="gap-4">
            <View class="gap-2">
              <Text class="text-xs font-bold text-foreground">
                {`Alignment (single): ${alignment() || "none"}`}
              </Text>
              <ToggleGroup
                type="single"
                variant="outline"
                value={alignment()}
                onValueChange={(next) => alignment.set(next)}
                accessibilityLabel="Text alignment"
              >
                <ToggleGroupItem value="left" accessibilityLabel="Align left">
                  <Icon icon={TextAlignStart} size={16} />
                </ToggleGroupItem>
                <ToggleGroupItem value="center" accessibilityLabel="Align center">
                  <Icon icon={TextAlignCenter} size={16} />
                </ToggleGroupItem>
                <ToggleGroupItem value="right" accessibilityLabel="Align right">
                  <Icon icon={TextAlignEnd} size={16} />
                </ToggleGroupItem>
              </ToggleGroup>
            </View>

            <View class="gap-2">
              <Text class="text-xs font-bold text-foreground">
                {`Formatting (multiple, spacing=8): ${formats().join(", ") || "none"}`}
              </Text>
              <ToggleGroup
                type="multiple"
                variant="outline"
                spacing={8}
                value={formats()}
                onValueChange={(next) => formats.set(next)}
                accessibilityLabel="Text formatting"
              >
                <ToggleGroupItem value="bold" accessibilityLabel="Bold">
                  <Icon icon={Bold} size={16} />
                  Bold
                </ToggleGroupItem>
                <ToggleGroupItem value="italic" accessibilityLabel="Italic">
                  <Icon icon={Italic} size={16} />
                  Italic
                </ToggleGroupItem>
                <ToggleGroupItem value="underline" accessibilityLabel="Underline">
                  <Icon icon={Underline} size={16} />
                  Underline
                </ToggleGroupItem>
              </ToggleGroup>
            </View>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vertical Orientation & Disabled States</CardTitle>
          <CardDescription>
            Stacked vertical toolbar navigation alongside item- and group-level disabled controls.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row flex-wrap items-start gap-6">
            <ToggleGroup
              type="single"
              orientation="vertical"
              variant="outline"
              size="sm"
              defaultValue="list"
              accessibilityLabel="View mode"
            >
              <ToggleGroupItem value="list">List</ToggleGroupItem>
              <ToggleGroupItem value="board">Board</ToggleGroupItem>
              <ToggleGroupItem value="timeline" disabled>
                Timeline
              </ToggleGroupItem>
            </ToggleGroup>

            <ToggleGroup
              type="single"
              defaultValue="locked"
              disabled
              accessibilityLabel="Locked controls"
            >
              <ToggleGroupItem value="locked">Locked</ToggleGroupItem>
              <ToggleGroupItem value="read-only">Read-only</ToggleGroupItem>
            </ToggleGroup>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
