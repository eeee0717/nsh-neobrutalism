import { signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  HoverCard,
  HoverCardContent,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `HoverCard` covering pointer hover delays, interactive content, and controlled preview. */
export function HoverCardDemo() {
  const followed = signal(false);
  const controlledOpen = signal(false);

  return (
    <View testID="demo-hover-card" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Pointer HoverCard</CardTitle>
          <CardDescription>
            Rest the pointer on the trigger for 600ms to preview interactive content. Escape or an outside click closes immediately.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-hover-card-status" class="text-sm font-bold text-foreground">
            {`Status: ${followed() ? "Following @nsh_neobrutalism" : "Not following"}`}
          </Text>

          <View class="flex-row flex-wrap items-center gap-4">
            <HoverCard
              testID="demo-hover-card-default"
              trigger={
                <Button size="sm" variant="neutral">
                  @nsh_neobrutalism
                </Button>
              }
            >
              <HoverCardContent>
                <View class="flex-row items-center justify-between gap-2">
                  <Text class="text-sm font-bold text-primary-foreground">
                    @nsh_neobrutalism
                  </Text>
                  <Badge variant="neutral">v0.2</Badge>
                </View>
                <Text class="text-sm font-medium text-primary-foreground">
                  Bold borders, 4px hard offset shadows, and 30 palettes for Native Shell desktop & web apps.
                </Text>
                <Button
                  size="xs"
                  variant="neutral"
                  onPress={() => followed.update((v) => !v)}
                >
                  {followed() ? "Following" : "Follow"}
                </Button>
              </HoverCardContent>
            </HoverCard>

            <HoverCard
              openDelay={150}
              closeDelay={150}
              placement="right"
              trigger={
                <Button size="sm">
                  Fast Preview (150ms)
                </Button>
              }
            >
              <HoverCardContent>
                <Text class="text-sm font-bold text-primary-foreground">
                  Quick Summary
                </Text>
                <Text class="text-sm font-medium text-primary-foreground">
                  Custom openDelay and closeDelay tune hover responsiveness.
                </Text>
              </HoverCardContent>
            </HoverCard>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Controlled HoverCard</CardTitle>
          <CardDescription>
            Drive open state programmatically while retaining pointer hover and Escape dismissal.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="flex-row flex-wrap items-center gap-4">
            <HoverCard
              open={controlledOpen()}
              onOpenChange={({ open }) => controlledOpen.set(open)}
              placement="top"
              align="start"
              popupClass="w-72"
              trigger={
                <Button size="sm" variant="neutral">
                  Release Notes
                </Button>
              }
            >
              <HoverCardContent>
                <Text class="text-sm font-bold text-primary-foreground">
                  v0.2 Overlays & Menus
                </Text>
                <Text class="text-sm font-medium text-primary-foreground">
                  Includes Popover, HoverCard, Tooltip, Dialog, AlertDialog, Sheet, Menus, and Toast.
                </Text>
              </HoverCardContent>
            </HoverCard>

            <Button
              size="sm"
              variant="noShadow"
              onPress={() => controlledOpen.update((v) => !v)}
            >
              {controlledOpen() ? "Close Preview" : "Open Preview"}
            </Button>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
