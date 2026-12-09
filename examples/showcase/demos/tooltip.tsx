import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Tooltip`, `TooltipProvider`, and `TooltipTrigger`. */
export function TooltipDemo() {
  const clicks = signal(0);
  const pinnedOpen = signal(false);

  return (
    <View testID="demo-tooltip" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Native Host & TooltipTrigger</CardTitle>
          <CardDescription>
            Attach tooltips directly via HostProps.tooltip or wrap triggers with TooltipTrigger without blocking presses.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-tooltip-clicks" class="text-sm font-bold text-foreground">
            {`Trigger presses: ${clicks()}`}
          </Text>

          <View class="flex-row flex-wrap items-center gap-4">
            <Button
              size="sm"
              onPress={() => clicks.update((n) => n + 1)}
              tooltip={<Tooltip>Copy link (Cmd+C)</Tooltip>}
            >
              Native Host Tooltip
            </Button>

            <TooltipTrigger content="Save current changes">
              <Button
                size="sm"
                variant="neutral"
                onPress={() => clicks.update((n) => n + 1)}
              >
                TooltipTrigger
              </Button>
            </TooltipTrigger>

            <TooltipTrigger content="Disabled hint" disabled>
              <Button size="sm" variant="neutral">
                Disabled Tooltip
              </Button>
            </TooltipTrigger>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>TooltipProvider & Grace Period</CardTitle>
          <CardDescription>
            Share delay and placement defaults across a toolbar; moving between adjacent triggers skips the delay during NSH's 300ms grace period.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <TooltipProvider delay={200} placement="bottom" offset={8}>
            <View class="flex-row flex-wrap items-center gap-3">
              <TooltipTrigger content="Top placement override" placement="top">
                <Button size="sm" variant="neutral">
                  Top
                </Button>
              </TooltipTrigger>

              <TooltipTrigger content="Inherited bottom placement">
                <Button size="sm" variant="neutral">
                  Bottom
                </Button>
              </TooltipTrigger>

              <TooltipTrigger content="Left placement override" placement="left">
                <Button size="sm" variant="neutral">
                  Left
                </Button>
              </TooltipTrigger>

              <TooltipTrigger content="Right placement override" placement="right">
                <Button size="sm" variant="neutral">
                  Right
                </Button>
              </TooltipTrigger>
            </View>
          </TooltipProvider>

          <View class="flex-row flex-wrap items-center gap-4 pt-4">
            <TooltipTrigger
              content="Controlled tooltip bubble"
              placement="right"
              open={pinnedOpen()}
              onOpenChange={({ open }) => pinnedOpen.set(open)}
            >
              <Button size="sm">Controlled Target</Button>
            </TooltipTrigger>

            <Button
              size="sm"
              variant="noShadow"
              onPress={() => pinnedOpen.update((v) => !v)}
            >
              {pinnedOpen() ? "Hide Tooltip" : "Show Tooltip"}
            </Button>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
