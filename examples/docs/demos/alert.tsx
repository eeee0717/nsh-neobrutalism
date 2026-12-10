import { View } from "nsh";
import { Icon } from "nsh-icon";
import { CircleAlert, Info, Terminal } from "nsh-icon-lucide";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Alert` covering `default` and `destructive` variants with and without Content Icons. */
export function AlertDemo() {
  return (
    <View testID="demo-alert" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Alert Variants</CardTitle>
          <CardDescription>
            Status banners with role="alert", 2px borders, 4px offset shadows, and optional leading Content Icons.
          </CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <Alert
            testID="demo-alert-default"
            icon={<Icon icon={Terminal} size={16} />}
          >
            <AlertTitle>Heads up!</AlertTitle>
            <AlertDescription>
              You can add components to your NSH application with zero theme warnings.
            </AlertDescription>
          </Alert>

          <Alert
            testID="demo-alert-destructive"
            variant="destructive"
            icon={<Icon icon={CircleAlert} size={16} />}
          >
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Your session has expired. Please sign in again to continue.
            </AlertDescription>
          </Alert>

          <Alert icon={<Icon icon={Info} size={16} />} class="bg-secondary text-foreground">
            <AlertTitle>Custom Neutral Surface</AlertTitle>
            <AlertDescription>
              Consumer classes override background and foreground colors cleanly.
            </AlertDescription>
          </Alert>

          <Alert>
            <AlertTitle>Text-Only Alert</AlertTitle>
            <AlertDescription>
              Omitting the icon prop keeps title and description stacked cleanly.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </View>
  );
}
