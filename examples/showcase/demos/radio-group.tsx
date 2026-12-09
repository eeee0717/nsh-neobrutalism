import { signal, Text, View } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  RadioGroup,
  RadioGroupItem,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `RadioGroup` and `RadioGroupItem` covering orientations, disabled/invalid states, and arrow roving focus. */
export function RadioGroupDemo() {
  const density = signal("comfortable");
  const alignment = signal("center");

  return (
    <View testID="demo-radio-group" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Vertical RadioGroup</CardTitle>
          <CardDescription>
            Exclusive option selection with filled dot indicator and arrow-key roving focus.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            testID="demo-rg-vertical"
            accessibilityLabel="Display density"
            value={density()}
            onValueChange={(val) => density.set(val)}
          >
            <RadioGroupItem value="default">Default</RadioGroupItem>
            <RadioGroupItem value="comfortable">Comfortable</RadioGroupItem>
            <RadioGroupItem value="compact" disabled>
              Compact (Disabled)
            </RadioGroupItem>
          </RadioGroup>

          <Text class="text-xs font-medium text-foreground">
            {`Selected density: ${density()}`}
          </Text>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Horizontal, Disabled & Invalid Groups</CardTitle>
          <CardDescription>
            Maps orientation to both NSH axis and flex-row/flex-col layout.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            testID="demo-rg-horizontal"
            accessibilityLabel="Text alignment"
            orientation="horizontal"
            value={alignment()}
            onValueChange={(val) => alignment.set(val)}
          >
            <RadioGroupItem value="left">Left</RadioGroupItem>
            <RadioGroupItem value="center">Center</RadioGroupItem>
            <RadioGroupItem value="right">Right</RadioGroupItem>
          </RadioGroup>

          <RadioGroup
            testID="demo-rg-disabled"
            accessibilityLabel="Disabled group"
            orientation="horizontal"
            defaultValue="a"
            disabled
          >
            <RadioGroupItem value="a">Group Disabled A</RadioGroupItem>
            <RadioGroupItem value="b">Group Disabled B</RadioGroupItem>
          </RadioGroup>

          <RadioGroup
            testID="demo-rg-invalid"
            accessibilityLabel="Invalid group"
            invalid
          >
            <RadioGroupItem value="required">
              Required selection (invalid)
            </RadioGroupItem>
          </RadioGroup>
        </CardContent>
      </Card>
    </View>
  );
}
