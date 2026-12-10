import { signal, Text, View, type InputRef } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Label` covering press-to-focus, disabled dimming, and custom styling. */
export function LabelDemo() {
  let emailRef: InputRef | undefined;
  const focusCount = signal(0);

  return (
    <View testID="demo-label" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Press-to-Focus Form Label</CardTitle>
          <CardDescription>
            Pressing a Label with `targetRef` focuses its associated Input without stealing Tab stops.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-label-focus-count" class="text-sm font-medium text-foreground">
            {`Input focused via label/click: ${focusCount()}`}
          </Text>

          <View class="gap-2 max-w-md">
            <Label testID="demo-label-email" targetRef={() => emailRef}>
              Work Email
            </Label>
            <Input
              ref={(el) => {
                emailRef = el;
              }}
              testID="demo-label-email-input"
              placeholder="alex@company.com"
              onFocus={() => focusCount.update((n) => n + 1)}
            />
          </View>
        </CardContent>

        <CardFooter>
          <Button
            label="Reset Count"
            size="sm"
            variant="neutral"
            onPress={() => focusCount.set(0)}
          />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Label States</CardTitle>
          <CardDescription>
            Default typography, explicit `disabled` opacity dimming, and consumer `class` overrides.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="gap-3">
            <Label>Standard Label</Label>
            <Label disabled>Disabled Label (opacity-70)</Label>
            <Label class="text-destructive">Destructive Accent Label</Label>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
