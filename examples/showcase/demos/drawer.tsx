import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Minus, Plus, X } from "nsh-icon-lucide";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  type DrawerSide,
  type SheetDetent,
} from "nsh-neobrutalism";

const SIDES: readonly DrawerSide[] = ["bottom", "top", "left", "right"];

function formatDetent(detent: SheetDetent): string {
  if (typeof detent === "string") return detent;
  if ("height" in detent) return `${detent.height}pt`;
  return `${Math.round(detent.fraction * 100)}%`;
}

/** Isolated showcase demo for `Drawer` covering bottom detents, swipe grabber, all 4 edges, and opt-in close button. */
export function DrawerDemo() {
  const goal = signal(350);
  const currentDetent = signal<SheetDetent>("medium");
  const sideOpen = signal(false);
  const activeSide = signal<DrawerSide>("bottom");

  const openOnSide = (side: DrawerSide) => {
    activeSide.set(side);
    sideOpen.set(true);
  };

  return (
    <View testID="demo-drawer" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Bottom Drawer with Detents & Grabber</CardTitle>
          <CardDescription>
            Bottom-first Drawer with DrawerSwipeHandle grabber, closeOnSwipe, and NSH-native detents.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text testID="demo-drawer-goal" class="text-sm font-bold text-foreground">
            {`Daily goal: ${goal()} kcal · Active detent: ${formatDetent(currentDetent())}`}
          </Text>

          <Drawer>
            <DrawerTrigger testID="demo-drawer-open" size="sm">
              Open Drawer
            </DrawerTrigger>
            <DrawerContent
              detents={["medium", "large"]}
              defaultDetent="medium"
              onDetentChange={({ detent }) => currentDetent.set(detent)}
            >
              <DrawerHeader>
                <DrawerTitle>Move Goal</DrawerTitle>
                <DrawerDescription>
                  Set your daily activity goal. Press or drag the grabber to switch detents.
                </DrawerDescription>
              </DrawerHeader>

              <View class="flex flex-row items-center justify-center gap-6 py-4">
                <Button
                  variant="neutral"
                  size="icon"
                  accessibilityLabel="Decrease goal"
                  disabled={goal() <= 200}
                  onPress={() => goal.update((n) => Math.max(200, n - 10))}
                >
                  <Icon icon={Minus} size={16} />
                </Button>
                <View class="items-center min-w-28">
                  <Text class="text-4xl font-bold tracking-tight text-foreground">
                    {String(goal())}
                  </Text>
                  <Text class="text-xs font-bold uppercase text-foreground">
                    Calories / day
                  </Text>
                </View>
                <Button
                  variant="neutral"
                  size="icon"
                  accessibilityLabel="Increase goal"
                  disabled={goal() >= 600}
                  onPress={() => goal.update((n) => Math.min(600, n + 10))}
                >
                  <Icon icon={Plus} size={16} />
                </Button>
              </View>

              <DrawerFooter>
                <DrawerClose variant="neutral" size="sm">
                  Cancel
                </DrawerClose>
                <DrawerClose variant="default" size="sm">
                  Submit
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Edge-Docked Sides & Opt-in Close Button</CardTitle>
          <CardDescription>
            Supports all four edge sides with 2px inner-edge borders and opt-in showCloseButton.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row flex-wrap gap-3">
            {SIDES.map((side) => (
              <Button
                testID={`demo-drawer-side-${side}`}
                variant={side === "bottom" ? "default" : "neutral"}
                size="sm"
                label={`Open ${side[0].toUpperCase()}${side.slice(1)}`}
                onPress={() => openOnSide(side)}
              />
            ))}
          </View>

          <Drawer open={sideOpen()} onOpenChange={(next) => sideOpen.set(next)}>
            <DrawerContent
              side={activeSide()}
              showCloseButton
              closeIcon={<Icon icon={X} size={16} />}
            >
              <DrawerHeader>
                <DrawerTitle>{`Drawer (${activeSide()})`}</DrawerTitle>
                <DrawerDescription>
                  Docked to the {activeSide()} edge with an opt-in top-right close button.
                </DrawerDescription>
              </DrawerHeader>
              <Text class="text-sm text-foreground">
                Swipe-to-dismiss, detents, and the default swipe handle apply on bottom drawers per nsh/base Sheet bounds.
              </Text>
              <DrawerFooter>
                <DrawerClose size="sm">Done</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </CardContent>
      </Card>
    </View>
  );
}
