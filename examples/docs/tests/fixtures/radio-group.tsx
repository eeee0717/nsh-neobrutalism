import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { RadioGroup, RadioGroupItem } from "nsh-neobrutalism/radio-group";
import { applyPalette } from "nsh-neobrutalism/theme";

function RadioGroupFixture() {
  const uncontrolledValue = signal("comfortable");
  const controlledValue = signal("email");
  const horizontalValue = signal("left");
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-xl">
        <Text testID="rg-readout" class="text-sm font-bold text-foreground">
          {`Uncontrolled: ${uncontrolledValue()} | Controlled: ${controlledValue()} | Horizontal: ${horizontalValue()}`}
        </Text>
        <Text testID="palette-label" class="text-sm text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        {/* Uncontrolled vertical RadioGroup with middle disabled item */}
        <RadioGroup
          testID="rg-uncontrolled"
          accessibilityLabel="Spacing density"
          defaultValue="comfortable"
          onValueChange={(val) => uncontrolledValue.set(val)}
        >
          <RadioGroupItem testID="rg-opt-default" value="default">
            Default
          </RadioGroupItem>
          <RadioGroupItem testID="rg-opt-disabled" value="compact" disabled>
            Compact (Disabled)
          </RadioGroupItem>
          <RadioGroupItem testID="rg-opt-comfortable" value="comfortable">
            Comfortable
          </RadioGroupItem>
        </RadioGroup>

        {/* Controlled RadioGroup with custom indicator */}
        <RadioGroup
          testID="rg-controlled"
          accessibilityLabel="Contact method"
          value={controlledValue()}
          onValueChange={(val) => controlledValue.set(val)}
        >
          <RadioGroupItem
            testID="rg-ctrl-email"
            value="email"
            indicator={<Text testID="rg-custom-dot">*</Text>}
          >
            Email
          </RadioGroupItem>
          <RadioGroupItem testID="rg-ctrl-sms" value="sms">
            SMS
          </RadioGroupItem>
        </RadioGroup>

        {/* Horizontal RadioGroup */}
        <RadioGroup
          testID="rg-horizontal"
          accessibilityLabel="Alignment"
          orientation="horizontal"
          value={horizontalValue()}
          onValueChange={(val) => horizontalValue.set(val)}
        >
          <RadioGroupItem testID="rg-h-left" value="left">
            Left
          </RadioGroupItem>
          <RadioGroupItem testID="rg-h-center" value="center">
            Center
          </RadioGroupItem>
          <RadioGroupItem testID="rg-h-right" value="right">
            Right
          </RadioGroupItem>
        </RadioGroup>

        {/* Group-level disabled */}
        <RadioGroup
          testID="rg-group-disabled"
          accessibilityLabel="Disabled group"
          defaultValue="a"
          disabled
        >
          <RadioGroupItem testID="rg-gd-a" value="a">
            Option A
          </RadioGroupItem>
          <RadioGroupItem testID="rg-gd-b" value="b">
            Option B
          </RadioGroupItem>
        </RadioGroup>

        {/* Invalid group */}
        <RadioGroup
          testID="rg-invalid"
          accessibilityLabel="Invalid group"
          invalid
        >
          <RadioGroupItem testID="rg-inv-a" value="a">
            Required Option
          </RadioGroupItem>
        </RadioGroup>

        <View class="flex flex-row gap-3">
          <Button
            testID="btn-palette-emerald"
            label="Switch Emerald"
            variant="neutral"
            size="sm"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          />
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(RadioGroupFixture);
