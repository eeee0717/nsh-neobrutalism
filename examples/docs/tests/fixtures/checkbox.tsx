import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Heart, X } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import { Checkbox } from "nsh-neobrutalism/checkbox";
import { applyPalette } from "nsh-neobrutalism/theme";

function CheckboxFixture() {
  const uncontrolledState = signal("false");
  const controlled = signal(false);
  const indeterminate = signal(true);
  const customChecked = signal(true);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-xl">
        <Text testID="cb-readout" class="text-sm font-bold text-foreground">
          {`Uncontrolled: ${uncontrolledState()} | Controlled: ${String(controlled())} | Indeterminate: ${String(indeterminate())}`}
        </Text>
        <Text testID="palette-label" class="text-sm text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        <View class="gap-3">
          <Checkbox
            testID="cb-uncontrolled"
            defaultChecked={false}
            onChange={({ checked }) => uncontrolledState.set(String(checked))}
          >
            Accept terms
          </Checkbox>

          <Checkbox
            testID="cb-default-checked"
            defaultChecked={true}
            accessibilityLabel="Pre-checked option"
          >
            Pre-checked option
          </Checkbox>

          <Checkbox
            testID="cb-controlled"
            checked={controlled()}
            onChange={({ checked }) => controlled.set(checked)}
          >
            Controlled option
          </Checkbox>

          <Checkbox
            testID="cb-indeterminate"
            checked={!indeterminate()}
            indeterminate={indeterminate()}
            onChange={({ checked }) => indeterminate.set(!checked)}
          >
            Select all
          </Checkbox>

          <Checkbox
            testID="cb-disabled"
            disabled
            defaultChecked={true}
          >
            Disabled option
          </Checkbox>

          <Checkbox
            testID="cb-invalid"
            invalid
            defaultChecked={false}
          >
            Invalid required option
          </Checkbox>

          <Checkbox
            testID="cb-custom-icons"
            checked={customChecked()}
            checkIcon={<Icon icon={Heart} size={12} />}
            indeterminateIcon={<Icon icon={X} size={12} />}
            onChange={({ checked }) => customChecked.set(checked)}
          >
            Custom icon override
          </Checkbox>

          <Checkbox
            testID="cb-custom-indicator"
            defaultChecked={true}
            indicator={<Text testID="custom-indicator-mark">*</Text>}
          >
            Custom indicator slot
          </Checkbox>
        </View>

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
mount(CheckboxFixture);
