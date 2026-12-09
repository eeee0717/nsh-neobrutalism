import { Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { RefreshCw } from "nsh-icon-lucide";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Spinner,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Spinner` covering sizes, currentColor tinting, and custom icon overrides. */
export function SpinnerDemo() {
  return (
    <View testID="demo-spinner" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Sizes</CardTitle>
          <CardDescription>
            Three size presets (sm, default, lg) using animated Lucide LoaderCircle with accessible progressbar semantics.
          </CardDescription>
        </CardHeader>
        <CardContent class="flex flex-row flex-wrap items-center gap-6">
          <View class="flex flex-row items-center gap-2">
            <Spinner testID="demo-spinner-sm" size="sm" />
            <Text class="text-xs font-bold text-foreground">sm (16px)</Text>
          </View>
          <View class="flex flex-row items-center gap-2">
            <Spinner testID="demo-spinner-default" />
            <Text class="text-xs font-bold text-foreground">default (20px)</Text>
          </View>
          <View class="flex flex-row items-center gap-2">
            <Spinner testID="demo-spinner-lg" size="lg" />
            <Text class="text-xs font-bold text-foreground">lg (32px)</Text>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Color Inheritance & Composition</CardTitle>
          <CardDescription>
            Inherits currentColor from text-* utilities or parent containers, and composes cleanly inside Buttons and Badges.
          </CardDescription>
        </CardHeader>
        <CardContent class="flex flex-row flex-wrap items-center gap-4">
          <Spinner size="lg" class="text-primary" accessibilityLabel="Loading primary accent" />
          <Spinner size="lg" class="text-destructive" accessibilityLabel="Retrying error" />
          <Badge class="gap-2 py-1">
            <Spinner size="sm" accessibilityLabel="Syncing" />
            <Text class="text-xs font-bold text-primary-foreground">Syncing</Text>
          </Badge>
          <Button disabled>
            <Spinner size="sm" accessibilityLabel="Submitting" />
            <Text class="text-sm font-medium text-primary-foreground">Please wait</Text>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Custom Chrome Icon Override</CardTitle>
          <CardDescription>
            Replace the default LoaderCircle Chrome Icon via the optional JSX.Element icon prop.
          </CardDescription>
        </CardHeader>
        <CardContent class="flex flex-row items-center gap-4">
          <Spinner
            testID="demo-spinner-custom"
            size="lg"
            accessibilityLabel="Refreshing feed"
            icon={<Icon icon={RefreshCw} size={28} class="animate-spin" />}
          />
          <Text class="text-sm font-medium text-foreground">
            Custom RefreshCw Chrome Icon override
          </Text>
        </CardContent>
      </Card>
    </View>
  );
}
