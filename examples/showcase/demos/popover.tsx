import { signal, Text, View, type ViewRef } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "nsh-neobrutalism";

type DemoPlacement = "top" | "bottom" | "left" | "right";

/** Isolated showcase demo for `Popover` covering structured slots, placement, controlled state, and explicit anchoring. */
export function PopoverDemo() {
  const widthVal = signal("320px");
  const heightVal = signal("180px");
  const appliedCount = signal(0);
  const placement = signal<DemoPlacement>("bottom");
  const controlledOpen = signal(false);
  const anchorRef = signal<ViewRef | null>(null);

  return (
    <View testID="demo-popover" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Anchored Popover</CardTitle>
          <CardDescription>
            Bordered 4px-shadowed popup with structured header, title, description, and interactive controls.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Text testID="demo-popover-status" class="text-sm font-bold text-foreground">
            {`Saved dimensions: ${widthVal()} × ${heightVal()} (applied ${appliedCount()}x)`}
          </Text>

          <View class="flex-row flex-wrap items-center gap-4">
            <Popover
              testID="demo-popover-basic"
              align="start"
              trigger={
                <Button testID="demo-popover-trigger" size="sm">
                  Edit Dimensions
                </Button>
              }
            >
              <PopoverContent class="w-72">
                <PopoverHeader>
                  <PopoverTitle>Layer Dimensions</PopoverTitle>
                  <PopoverDescription>
                    Adjust width and height for the selected surface.
                  </PopoverDescription>
                </PopoverHeader>

                <View class="gap-2">
                  <View class="flex-row items-center gap-2">
                    <Label class="w-16 text-primary-foreground">Width</Label>
                    <Input
                      class="flex-1 h-9"
                      value={widthVal()}
                      onChange={({ value }) => widthVal.set(value)}
                    />
                  </View>
                  <View class="flex-row items-center gap-2">
                    <Label class="w-16 text-primary-foreground">Height</Label>
                    <Input
                      class="flex-1 h-9"
                      value={heightVal()}
                      onChange={({ value }) => heightVal.set(value)}
                    />
                  </View>
                </View>

                <Button
                  testID="demo-popover-apply"
                  size="sm"
                  variant="neutral"
                  onPress={() => appliedCount.update((n) => n + 1)}
                >
                  Apply Changes
                </Button>
              </PopoverContent>
            </Popover>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Placement, Controlled Open & External Anchor</CardTitle>
          <CardDescription>
            Switch anchor sides, drive open state externally, or attach a popup to a separate anchor ref.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="flex-row flex-wrap items-center gap-2">
            {(["top", "bottom", "left", "right"] as const).map((side) => (
              <Button
                size="xs"
                variant={placement() === side ? "default" : "neutral"}
                onPress={() => placement.set(side)}
              >
                {side}
              </Button>
            ))}
          </View>

          <View class="flex-row flex-wrap items-center gap-4 pt-2">
            <Popover
              open={controlledOpen()}
              onOpenChange={({ open }) => controlledOpen.set(open)}
              placement={placement()}
              offset={8}
              trigger={
                <Button size="sm" variant="neutral">
                  {`Controlled (${placement()})`}
                </Button>
              }
            >
              <PopoverContent class="w-60">
                <PopoverHeader>
                  <PopoverTitle>Controlled Popover</PopoverTitle>
                  <PopoverDescription>
                    {`Anchored on the ${placement()} side. Press Escape or outside to dismiss.`}
                  </PopoverDescription>
                </PopoverHeader>
                <Button size="xs" variant="neutral" onPress={() => controlledOpen.set(false)}>
                  Close
                </Button>
              </PopoverContent>
            </Popover>

            <Button
              size="sm"
              variant="noShadow"
              onPress={() => controlledOpen.update((v) => !v)}
            >
              {controlledOpen() ? "Hide Controlled" : "Show Controlled"}
            </Button>
          </View>

          <View class="flex-row flex-wrap items-center justify-between gap-4 pt-2">
            <Popover
              anchor={anchorRef()}
              placement="bottom"
              offset={8}
              trigger={
                <Button size="sm" variant="neutral">
                  Open at Target Badge
                </Button>
              }
            >
              <PopoverContent class="w-56">
                <PopoverHeader>
                  <PopoverTitle>External Anchor</PopoverTitle>
                  <PopoverDescription>
                    Anchored to the target surface on the right instead of the button.
                  </PopoverDescription>
                </PopoverHeader>
              </PopoverContent>
            </Popover>

            <View
              ref={(el) => anchorRef.set(el)}
              class="px-3 py-2 rounded-(--radius) border-2 border-border bg-secondary"
            >
              <Text class="text-xs font-bold text-foreground">Anchor Target</Text>
            </View>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
