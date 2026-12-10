import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ArrowLeft } from "nsh-icon-lucide";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetSide,
} from "nsh-neobrutalism";

const SIDES: readonly SheetSide[] = ["top", "right", "bottom", "left"];

/** Isolated showcase demo for `Sheet` covering all four sides, forms, close controls, and detents. */
export function SheetDemo() {
  const sideOpen = signal(false);
  const activeSide = signal<SheetSide>("right");
  const displayName = signal("Ada Lovelace");
  const username = signal("@ada");
  const savedProfile = signal("Ada Lovelace (@ada)");

  const openOnSide = (side: SheetSide) => {
    activeSide.set(side);
    sideOpen.set(true);
  };

  return (
    <View testID="demo-sheet" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Edge-Docked Sides</CardTitle>
          <CardDescription>
            Controlled Sheet docking flush to top, right, bottom, or left edges with a 2px inner-edge border.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text testID="demo-sheet-side-state" class="text-sm font-bold text-foreground">
            {`Active side: ${activeSide()} (${sideOpen() ? "open" : "closed"})`}
          </Text>

          <View class="flex flex-row flex-wrap gap-3">
            {SIDES.map((side) => (
              <Button
                testID={`demo-sheet-side-${side}`}
                variant={side === "right" ? "default" : "neutral"}
                size="sm"
                label={`Open ${side[0].toUpperCase()}${side.slice(1)}`}
                onPress={() => openOnSide(side)}
              />
            ))}
          </View>

          <Sheet open={sideOpen()} onOpenChange={(next) => sideOpen.set(next)}>
            <SheetContent side={activeSide()}>
              <SheetHeader>
                <SheetTitle>{`Sheet (${activeSide()})`}</SheetTitle>
                <SheetDescription>
                  Modal dialog panel docked to the {activeSide()} edge over a dimmed backdrop.
                </SheetDescription>
              </SheetHeader>
              <Text class="text-sm text-foreground">
                Press Escape, click the backdrop, click the top-right close button, or use SheetClose to dismiss.
              </Text>
              <SheetFooter>
                <SheetClose>Close</SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Uncontrolled Profile Drawer</CardTitle>
          <CardDescription>
            Compound SheetTrigger, SheetHeader, form inputs, and SheetFooter actions with focus trapping.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text testID="demo-sheet-profile" class="text-sm font-bold text-foreground">
            {`Saved profile: ${savedProfile()}`}
          </Text>

          <Sheet>
            <SheetTrigger testID="demo-sheet-profile-trigger" size="sm">
              Edit Profile
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Edit Profile</SheetTitle>
                <SheetDescription>
                  Update your display name and handle. Focus stays trapped inside while open.
                </SheetDescription>
              </SheetHeader>

              <View class="gap-3">
                <View class="gap-1.5">
                  <Label>Display Name</Label>
                  <Input
                    value={displayName()}
                    onChange={({ value }) => displayName.set(value)}
                    placeholder="Your name"
                  />
                </View>
                <View class="gap-1.5">
                  <Label>Handle</Label>
                  <Input
                    value={username()}
                    onChange={({ value }) => username.set(value)}
                    placeholder="@handle"
                  />
                </View>
              </View>

              <SheetFooter>
                <SheetClose variant="neutral" size="sm">
                  Cancel
                </SheetClose>
                <SheetClose
                  variant="default"
                  size="sm"
                  onPress={() => savedProfile.set(`${displayName()} (${username()})`)}
                >
                  Save Changes
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Close Overrides & Bottom Detents</CardTitle>
          <CardDescription>
            Configurable close button visibility, Chrome Icon override, and forwarded nsh/base bottom detents, grabber, and footer.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row flex-wrap gap-3">
            <Sheet>
              <SheetTrigger testID="demo-sheet-no-close" variant="neutral" size="sm">
                Without Close X
              </SheetTrigger>
              <SheetContent showCloseButton={false}>
                <SheetHeader>
                  <SheetTitle>Custom Dismiss Controls</SheetTitle>
                  <SheetDescription>
                    The top-right close button is hidden via showCloseButton=false.
                  </SheetDescription>
                </SheetHeader>
                <SheetFooter>
                  <SheetClose size="sm">Done</SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger testID="demo-sheet-custom-icon" variant="neutral" size="sm">
                Custom Close Icon
              </SheetTrigger>
              <SheetContent
                side="left"
                closeIcon={<Icon icon={ArrowLeft} size={16} />}
                closeButtonAccessibilityLabel="Close navigation drawer"
              >
                <SheetHeader>
                  <SheetTitle>Navigation Drawer</SheetTitle>
                  <SheetDescription>
                    Uses a custom ArrowLeft Chrome Icon override on the close button.
                  </SheetDescription>
                </SheetHeader>
                <SheetFooter>
                  <SheetClose size="sm">Dismiss</SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger testID="demo-sheet-detents" variant="neutral" size="sm">
                Bottom Detents & Grabber
              </SheetTrigger>
              <SheetContent
                side="bottom"
                closeOnSwipe
                grabber
                grabberAccessibilityLabel="Resize sheet"
                grabberClass="mx-auto my-2 h-1.5 w-12 rounded-full bg-border"
                detents={["medium", "large"]}
                defaultDetent="medium"
                footer={
                  <View testID="demo-sheet-pinned-footer" class="px-6 py-3 border-t-2 border-border bg-secondary flex-row justify-between items-center">
                    <Text class="text-xs font-bold text-foreground">
                      Pinned Native Sheet Footer
                    </Text>
                    <SheetClose size="xs">Done</SheetClose>
                  </View>
                }
              >
                <SheetHeader>
                  <SheetTitle>Resizable Bottom Sheet</SheetTitle>
                  <SheetDescription>
                    Press or drag the top grabber to cycle between medium and large detents.
                  </SheetDescription>
                </SheetHeader>
                <Text testID="demo-sheet-detent-description" class="text-sm text-foreground">
                  Native detents, grabber, closeOnSwipe, and pinned footer props are forwarded directly to nsh/base Sheet.
                </Text>
              </SheetContent>
            </Sheet>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
