import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Switch,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Switch` covering controlled/uncontrolled states, `default`/`sm` sizes, disabled, and invalid. */
export function SwitchDemo() {
  const airplaneMode = signal(false);
  const autoSave = signal(true);

  return (
    <View testID="demo-switch" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Switch Controls</CardTitle>
          <CardDescription>
            Binary settings toggles with scoped thumb transform transitions and zero color lag.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Switch
            testID="demo-sw-controlled"
            checked={airplaneMode()}
            onChange={({ checked }) => airplaneMode.set(checked)}
          >
            {`Airplane Mode (${airplaneMode() ? "On" : "Off"})`}
          </Switch>

          <Switch testID="demo-sw-uncontrolled" defaultChecked={true}>
            Uncontrolled defaultChecked
          </Switch>

          <Switch testID="demo-sw-disabled" disabled defaultChecked={true}>
            Disabled switch
          </Switch>

          <Switch testID="demo-sw-invalid" invalid defaultChecked={false}>
            Invalid setting (destructive border)
          </Switch>
        </CardContent>
        <CardFooter>
          <Button
            label="Toggle Airplane Mode"
            size="sm"
            variant="neutral"
            onPress={() => airplaneMode.update((v) => !v)}
          />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Switch Sizes</CardTitle>
          <CardDescription>
            Supports default (44x24) and compact sm (36x20) track and thumb sizes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row flex-wrap items-center gap-6">
            <Switch
              testID="demo-sw-default-size"
              checked={autoSave()}
              onChange={({ checked }) => autoSave.set(checked)}
            >
              Default Size
            </Switch>
            <Switch
              testID="demo-sw-sm-size"
              size="sm"
              checked={autoSave()}
              onChange={({ checked }) => autoSave.set(checked)}
            >
              Small Size (sm)
            </Switch>
          </View>
          <Text class="text-xs font-medium text-foreground">
            {`Auto-save: ${autoSave() ? "Enabled" : "Disabled"}`}
          </Text>
        </CardContent>
      </Card>
    </View>
  );
}
