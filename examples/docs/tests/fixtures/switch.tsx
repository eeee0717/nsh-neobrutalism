import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { Switch } from "nsh-neobrutalism/switch";
import { applyPalette } from "nsh-neobrutalism/theme";

function SwitchFixture() {
  const uncontrolledState = signal("false");
  const controlled = signal(false);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-xl">
        <Text testID="sw-readout" class="text-sm font-bold text-foreground">
          {`Uncontrolled: ${uncontrolledState()} | Controlled: ${String(controlled())}`}
        </Text>
        <Text testID="palette-label" class="text-sm text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        <View class="gap-3">
          <Switch
            testID="sw-uncontrolled"
            defaultChecked={false}
            onChange={({ checked }) => uncontrolledState.set(String(checked))}
          >
            Airplane mode
          </Switch>

          <Switch
            testID="sw-default-checked"
            defaultChecked={true}
          >
            Notifications enabled
          </Switch>

          <Switch
            testID="sw-controlled"
            checked={controlled()}
            onChange={({ checked }) => controlled.set(checked)}
          >
            Controlled setting
          </Switch>

          <View class="flex flex-row items-center gap-4">
            <Switch
              testID="sw-size-default"
              accessibilityLabel="Default size switch"
              defaultChecked={true}
            />
            <Switch
              testID="sw-size-sm"
              size="sm"
              accessibilityLabel="Small size switch"
              defaultChecked={true}
            />
          </View>

          <Switch
            testID="sw-disabled"
            disabled
            defaultChecked={true}
          >
            Disabled switch
          </Switch>

          <Switch
            testID="sw-invalid"
            invalid
            defaultChecked={false}
          >
            Invalid switch
          </Switch>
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
mount(SwitchFixture);
