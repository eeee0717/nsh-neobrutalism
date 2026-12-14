import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { ArrowLeft } from "nsh-icon-lucide";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetDetent,
  type SheetSide,
} from "nsh-neobrutalism/sheet";
import { applyPalette } from "nsh-neobrutalism/theme";

function formatDetent(detent: SheetDetent): string {
  if (typeof detent === "string") return detent;
  if ("height" in detent) return `height:${detent.height}`;
  return `fraction:${detent.fraction}`;
}

function SheetFixture() {
  const uncontrolledChanges = signal(0);
  const uncontrolledLast = signal<"open" | "closed">("closed");
  const controlledOpen = signal(false);
  const activeSide = signal<SheetSide>("right");
  const cancelCount = signal(0);
  const openEvents = signal(0);
  const closeEvents = signal(0);
  const bgClicks = signal(0);
  const innerClicks = signal(0);
  const detentLabel = signal("medium");
  const paletteLabel = signal("green");
  const standaloneMounted = signal(false);
  const standaloneCloses = signal(0);

  const openSide = (side: SheetSide) => {
    activeSide.set(side);
    controlledOpen.set(true);
  };

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-2xl">
        <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
          <Text testID="uncontrolled-log" class="text-xs font-bold text-foreground">
            {`Uncontrolled: ${uncontrolledLast()} (${uncontrolledChanges()})`}
          </Text>
          <Text testID="controlled-log" class="text-xs font-bold text-foreground">
            {`ControlledOpen: ${controlledOpen() ? "open" : "closed"}`}
          </Text>
          <Text testID="side-log" class="text-xs font-bold text-foreground">
            {`Side: ${activeSide()}`}
          </Text>
          <Text testID="cancel-log" class="text-xs font-bold text-foreground">
            {`Cancels: ${cancelCount()}`}
          </Text>
          <Text testID="lifecycle-log" class="text-xs font-bold text-foreground">
            {`Lifecycle: open=${openEvents()} close=${closeEvents()}`}
          </Text>
          <Text testID="bg-log" class="text-xs font-bold text-foreground">
            {`BgClicks: ${bgClicks()}`}
          </Text>
          <Text testID="inner-log" class="text-xs font-bold text-foreground">
            {`InnerClicks: ${innerClicks()}`}
          </Text>
          <Text testID="detent-log" class="text-xs font-bold text-foreground">
            {`Detent: ${detentLabel()}`}
          </Text>
          <Text testID="palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <Text testID="standalone-log" class="text-xs font-bold text-foreground">
            {`StandaloneCloses: ${standaloneCloses()}`}
          </Text>
        </View>

        {/* 1. Uncontrolled default (side="right") */}
        <View class="flex flex-row flex-wrap gap-3">
          <Sheet
            onOpenChange={(next) => {
              uncontrolledChanges.update((n) => n + 1);
              uncontrolledLast.set(next ? "open" : "closed");
            }}
          >
            <SheetTrigger testID="trigger-default">Open Right Sheet</SheetTrigger>
            <SheetContent
              testID="sheet-default"
              closeButtonTestID="close-x-default"
              onCancel={() => cancelCount.update((n) => n + 1)}
              onOpen={() => openEvents.update((n) => n + 1)}
              onClose={() => closeEvents.update((n) => n + 1)}
            >
              <SheetHeader>
                <SheetTitle>Edit Profile</SheetTitle>
                <SheetDescription>
                  Update your workspace profile details and preferences.
                </SheetDescription>
              </SheetHeader>
              <View testID="sheet-default-body" class="gap-3">
                <Text class="text-sm text-foreground">
                  Uncontrolled sheet content body.
                </Text>
                <Button
                  testID="sheet-inner-action"
                  class="self-start px-3 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  onPress={() => innerClicks.update((n) => n + 1)}
                >
                  Save Profile
                </Button>
              </View>
              <SheetFooter>
                <SheetClose testID="sheet-close-default">Cancel</SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          {/* Background control to verify modal focus trap */}
          <Button
            testID="bg-action"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onPress={() => bgClicks.update((n) => n + 1)}
          >
            Background Action
          </Button>
        </View>

        {/* 2. Controlled 4-side Sheet */}
        <View class="flex flex-row flex-wrap gap-3">
          <Button
            testID="open-side-right"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-sm font-medium"
            onPress={() => openSide("right")}
          >
            Side Right
          </Button>
          <Button
            testID="open-side-left"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-sm font-medium"
            onPress={() => openSide("left")}
          >
            Side Left
          </Button>
          <Button
            testID="open-side-top"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-sm font-medium"
            onPress={() => openSide("top")}
          >
            Side Top
          </Button>
          <Button
            testID="open-side-bottom"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-sm font-medium"
            onPress={() => openSide("bottom")}
          >
            Side Bottom
          </Button>
        </View>

        <Sheet
          class="self-start"
          open={controlledOpen()}
          onOpenChange={(next) => controlledOpen.set(next)}
        >
          <SheetTrigger testID="trigger-controlled" variant="neutral">
            Open Controlled Sheet
          </SheetTrigger>
          <SheetContent
            testID="sheet-controlled"
            side={activeSide()}
            accessibilityLabel={`Controlled ${activeSide()} sheet`}
            closeButtonTestID="close-x-controlled"
            onCancel={() => cancelCount.update((n) => n + 1)}
          >
            <SheetHeader testID="sheet-controlled-header">
              <SheetTitle>{`Docked ${activeSide()} sheet`}</SheetTitle>
              <SheetDescription>
                Verifies 2px inner-edge border and edge-docked layout.
              </SheetDescription>
            </SheetHeader>
            <View testID="sheet-controlled-body" class="gap-2">
              <Text class="text-sm text-foreground">
                {`Active side: ${activeSide()}`}
              </Text>
            </View>
            <SheetFooter testID="sheet-controlled-footer">
              <SheetClose testID="sheet-close-controlled">Done</SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        {/* 3. showCloseButton={false} & custom closeIcon & locked dismissal */}
        <View class="flex flex-row flex-wrap gap-3">
          <Sheet>
            <SheetTrigger testID="trigger-no-close" variant="neutral" size="sm">
              No Close X
            </SheetTrigger>
            <SheetContent
              testID="sheet-no-close"
              showCloseButton={false}
              closeButtonTestID="close-x-hidden"
            >
              <SheetHeader>
                <SheetTitle>Minimal Sheet</SheetTitle>
                <SheetDescription>No top-right X button rendered.</SheetDescription>
              </SheetHeader>
              <SheetFooter>
                <SheetClose testID="close-no-x">Dismiss Manually</SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <Sheet>
            <SheetTrigger testID="trigger-custom-icon" variant="neutral" size="sm">
              Custom Close Icon
            </SheetTrigger>
            <SheetContent
              testID="sheet-custom-icon"
              closeIcon={<Icon icon={ArrowLeft} size={16} />}
              closeButtonAccessibilityLabel="Dismiss panel"
              closeButtonTestID="close-custom-icon"
            >
              <SheetHeader>
                <SheetTitle>Custom Icon Sheet</SheetTitle>
                <SheetDescription>Uses ArrowLeft Chrome Icon override.</SheetDescription>
              </SheetHeader>
              <SheetFooter>
                <SheetClose testID="close-custom-btn">Close</SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <Sheet>
            <SheetTrigger testID="trigger-locked" variant="neutral" size="sm">
              Locked Sheet
            </SheetTrigger>
            <SheetContent
              testID="sheet-locked"
              closeOnEscape={false}
              closeOnBackdropPress={false}
              onCancel={() => cancelCount.update((n) => n + 1)}
            >
              <SheetHeader>
                <SheetTitle>Locked Sheet</SheetTitle>
                <SheetDescription>
                  Escape and backdrop presses fire onCancel without closing.
                </SheetDescription>
              </SheetHeader>
              <SheetFooter>
                <SheetClose testID="close-locked-btn">Acknowledge</SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <Sheet>
            <SheetTrigger testID="trigger-bottom-detents" variant="neutral" size="sm">
              Bottom Detents
            </SheetTrigger>
            <SheetContent
              testID="sheet-bottom-detents"
              side="bottom"
              closeOnSwipe
              grabber
              grabberAccessibilityLabel="Resize bottom sheet"
              grabberClass="mx-auto my-2 h-1.5 w-12 rounded-full bg-border"
              detents={["medium", "large"]}
              defaultDetent="medium"
              autoFocus={false}
              onDetentChange={({ detent }) => detentLabel.set(formatDetent(detent))}
              footer={
                <View
                  testID="sheet-native-footer"
                  class="px-6 py-3 border-t-2 border-border bg-secondary flex-row justify-between items-center"
                >
                  <Text class="text-sm font-bold text-foreground">Native Footer Bar</Text>
                </View>
              }
            >
              <SheetHeader>
                <SheetTitle>Detents & Footer</SheetTitle>
                <SheetDescription>
                  Forwards detents, grabber, closeOnSwipe, autoFocus, and footer to nsh/base Sheet.
                </SheetDescription>
              </SheetHeader>
              <SheetFooter>
                <SheetClose testID="close-detents-btn">Close Detents</SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </View>

        <View class="flex flex-row flex-wrap gap-3">
          <Button
            testID="sheet-palette-emerald"
            class="self-start px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-sm font-medium"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          >
            Switch Emerald
          </Button>
          <Button
            testID="toggle-standalone-sheet"
            class="self-start px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-sm font-medium"
            onPress={() => standaloneMounted.update((v) => !v)}
          >
            Toggle Standalone
          </Button>
        </View>

        {/* 4. Standalone uncontrolled SheetContent with defaultOpen (no enclosing Sheet root) */}
        <If when={standaloneMounted()}>
          <SheetContent
            testID="sheet-standalone"
            defaultOpen
            closeButtonTestID="close-x-standalone"
            onOpenChange={({ open }) => {
              if (!open) standaloneCloses.update((n) => n + 1);
            }}
          >
            <SheetHeader>
              <SheetTitle>Standalone DefaultOpen Sheet</SheetTitle>
              <SheetDescription>
                Uncontrolled SheetContent mounted without an enclosing Sheet root.
              </SheetDescription>
            </SheetHeader>
            <View testID="sheet-standalone-body">
              <Text class="text-sm text-foreground">Standalone sheet body.</Text>
            </View>
            <SheetFooter>
              <SheetClose testID="sheet-standalone-close">Close Standalone</SheetClose>
            </SheetFooter>
          </SheetContent>
        </If>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(SheetFixture);
