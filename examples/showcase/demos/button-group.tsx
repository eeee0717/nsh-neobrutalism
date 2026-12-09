import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ArrowLeft, ArrowRight, Bold, Italic, Underline } from "nsh-icon-lucide";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `ButtonGroup` covering horizontal/vertical orientations, separators, text slots, and nested groups. */
export function ButtonGroupDemo() {
  const lastAction = signal("(none)");

  return (
    <View testID="demo-button-group" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Horizontal & Text Addon Groups</CardTitle>
          <CardDescription>
            Grouped Neobrutalist actions framed with a 2px border, 4px shadow, and perpendicular 2px dividers.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text class="text-sm font-bold text-foreground">
            {`Last activated: ${lastAction()}`}
          </Text>

          <View class="gap-4">
            <ButtonGroup accessibilityLabel="Formatting actions">
              <ButtonGroupText>Format</ButtonGroupText>
              <ButtonGroupSeparator />
              <Button
                size="icon"
                accessibilityLabel="Bold"
                onPress={() => lastAction.set("Bold")}
              >
                <Icon icon={Bold} size={16} />
              </Button>
              <ButtonGroupSeparator />
              <Button
                size="icon"
                variant="neutral"
                accessibilityLabel="Italic"
                onPress={() => lastAction.set("Italic")}
              >
                <Icon icon={Italic} size={16} />
              </Button>
              <ButtonGroupSeparator />
              <Button
                size="icon"
                variant="neutral"
                accessibilityLabel="Underline"
                onPress={() => lastAction.set("Underline")}
              >
                <Icon icon={Underline} size={16} />
              </Button>
            </ButtonGroup>

            <ButtonGroup accessibilityLabel="Document actions">
              <Button
                label="Archive"
                variant="neutral"
                onPress={() => lastAction.set("Archive")}
              />
              <ButtonGroupSeparator />
              <Button
                label="Publish"
                onPress={() => lastAction.set("Publish")}
              />
              <ButtonGroupSeparator />
              <Button
                label="Locked"
                disabled
                onPress={() => lastAction.set("Locked")}
              />
            </ButtonGroup>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vertical Orientation & Nested Groups</CardTitle>
          <CardDescription>
            Context-propagated vertical separators and nested sub-groups without CSS sibling selectors.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="flex flex-row flex-wrap items-start gap-6">
            <ButtonGroup orientation="vertical" accessibilityLabel="Vertical zoom controls">
              <Button
                label="Zoom In"
                size="sm"
                onPress={() => lastAction.set("Zoom In")}
              />
              <ButtonGroupSeparator />
              <ButtonGroupText>100%</ButtonGroupText>
              <ButtonGroupSeparator />
              <Button
                label="Zoom Out"
                size="sm"
                variant="neutral"
                onPress={() => lastAction.set("Zoom Out")}
              />
            </ButtonGroup>

            <ButtonGroup accessibilityLabel="Pagination button group">
              <ButtonGroup accessibilityLabel="Back">
                <Button
                  size="icon-sm"
                  variant="neutral"
                  accessibilityLabel="Previous"
                  onPress={() => lastAction.set("Previous")}
                >
                  <Icon icon={ArrowLeft} size={16} />
                </Button>
              </ButtonGroup>
              <ButtonGroupSeparator />
              <ButtonGroup accessibilityLabel="Pages">
                <Button
                  label="1"
                  size="sm"
                  onPress={() => lastAction.set("Page 1")}
                />
                <ButtonGroupSeparator />
                <Button
                  label="2"
                  size="sm"
                  variant="neutral"
                  onPress={() => lastAction.set("Page 2")}
                />
                <ButtonGroupSeparator />
                <Button
                  size="icon-sm"
                  variant="neutral"
                  accessibilityLabel="Next"
                  onPress={() => lastAction.set("Next")}
                >
                  <Icon icon={ArrowRight} size={16} />
                </Button>
              </ButtonGroup>
            </ButtonGroup>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
