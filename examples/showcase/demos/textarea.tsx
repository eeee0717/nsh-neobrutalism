import { signal, Text, View, type InputRef } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Label,
  Textarea,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Textarea` covering multiline entry, `minHeight`, `onContentSizeChange`, and field states. */
export function TextareaDemo() {
  let bioRef: InputRef | undefined;
  const bio = signal("Bold 2px borders.\nCrisp 4px geometry.");
  const contentHeight = signal(0);

  return (
    <View testID="demo-textarea" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Multi-line Textarea</CardTitle>
          <CardDescription>
            Wraps multiline `nsh/base` `Input` with Return newlines, `minHeight`, and content size callbacks.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="gap-2 max-w-md">
            <Label targetRef={() => bioRef}>Project Notes</Label>
            <Textarea
              ref={(el) => {
                bioRef = el;
              }}
              testID="demo-textarea-bio"
              placeholder="Write multi-line notes..."
              value={bio()}
              onChange={(e) => bio.set(e.value)}
              onContentSizeChange={(e) => contentHeight.set(Math.round(e.size.height))}
            />
          </View>

          <Text class="text-sm font-medium text-foreground">
            {`Characters: ${bio().length} | Measured content height: ${contentHeight()}pt`}
          </Text>
        </CardContent>

        <CardFooter>
          <Button
            label="Clear Notes"
            size="sm"
            variant="neutral"
            onPress={() => bio.set("")}
          />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sizing & Field States</CardTitle>
          <CardDescription>
            Custom `minHeight` style forwarding alongside `invalid`, `readonly`, and `disabled` states.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="gap-4 max-w-md">
            <View class="gap-1.5">
              <Label>Custom minHeight (120pt)</Label>
              <Textarea
                minHeight={120}
                defaultValue="Configured with minHeight={120}."
              />
            </View>

            <View class="gap-1.5">
              <Label>Invalid</Label>
              <Textarea defaultValue="Missing required details." invalid />
            </View>

            <View class="gap-1.5">
              <Label>Readonly</Label>
              <Textarea defaultValue="Read-only audit log entry." readonly />
            </View>

            <View class="gap-1.5">
              <Label disabled>Disabled</Label>
              <Textarea defaultValue="Disabled textarea." disabled />
            </View>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
