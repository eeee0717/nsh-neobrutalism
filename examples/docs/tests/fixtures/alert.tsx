import { mount, Scroll, signal, View } from "nsh";
import { Icon } from "nsh-icon";
import { CircleAlert, Terminal } from "nsh-icon-lucide";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "nsh-neobrutalism/alert";
import { Button } from "nsh-neobrutalism/button";
import { applyPalette } from "nsh-neobrutalism/theme";

function AlertFixture() {
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-5 max-w-xl">
        <Alert testID="alert-default">
          <AlertTitle testID="alert-default-title">Heads up!</AlertTitle>
          <AlertDescription testID="alert-default-desc">
            You can add components to your app using the CLI.
          </AlertDescription>
        </Alert>

        <Alert
          testID="alert-with-icon"
          icon={<Icon testID="alert-icon-terminal" icon={Terminal} size={16} />}
        >
          <AlertTitle testID="alert-icon-title">Terminal Notice</AlertTitle>
          <AlertDescription testID="alert-icon-desc">
            Build completed with zero unknown class warnings.
          </AlertDescription>
        </Alert>

        <Alert
          testID="alert-destructive"
          variant="destructive"
          icon={<Icon testID="alert-icon-error" icon={CircleAlert} size={16} />}
        >
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Your session has expired. Please log in again.
          </AlertDescription>
        </Alert>

        <Alert
          testID="alert-custom"
          accessibilityLabel="Custom notice"
          class="bg-secondary text-foreground shadow-none"
          style={{ opacity: 0.5 }}
        >
          <AlertTitle>Override Alert</AlertTitle>
          <AlertDescription>Consumer class and style override.</AlertDescription>
        </Alert>

        <Button
          testID="alert-palette-emerald"
          label={`Palette: ${paletteLabel()}`}
          variant="neutral"
          size="sm"
          onPress={() => {
            applyPalette("emerald");
            paletteLabel.set("emerald");
          }}
        />
      </View>
    </Scroll>
  );
}

applyPalette();
mount(AlertFixture);
