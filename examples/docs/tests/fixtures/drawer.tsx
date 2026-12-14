import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { ArrowLeft } from "nsh-icon-lucide";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerSwipeHandle,
  DrawerTitle,
  DrawerTrigger,
  type DrawerSide,
  type SheetDetent,
} from "nsh-neobrutalism/drawer";
import { applyPalette } from "nsh-neobrutalism/theme";

function formatDetent(detent: SheetDetent): string {
  if (typeof detent === "string") return detent;
  if ("height" in detent) return `height:${detent.height}`;
  return `fraction:${Number(detent.fraction.toFixed(2))}`;
}

function DrawerFixture() {
  const uncontrolledChanges = signal(0);
  const uncontrolledLast = signal<"open" | "closed">("closed");
  const controlledOpen = signal(false);
  const activeSide = signal<DrawerSide>("bottom");
  const cancelCount = signal(0);
  const bgClicks = signal(0);
  const innerClicks = signal(0);
  const uncontrolledDetentLabel = signal("medium");
  const controlledDetent = signal<SheetDetent>({ fraction: 0.4 });
  const paletteLabel = signal("green");
  const standaloneMounted = signal(false);
  const standaloneCloses = signal(0);

  const openSide = (side: DrawerSide) => {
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
          <Text testID="bg-log" class="text-xs font-bold text-foreground">
            {`BgClicks: ${bgClicks()}`}
          </Text>
          <Text testID="inner-log" class="text-xs font-bold text-foreground">
            {`InnerClicks: ${innerClicks()}`}
          </Text>
          <Text testID="detent-log" class="text-xs font-bold text-foreground">
            {`Detent: ${uncontrolledDetentLabel()}`}
          </Text>
          <Text testID="controlled-detent-log" class="text-xs font-bold text-foreground">
            {`ControlledDetent: ${formatDetent(controlledDetent())}`}
          </Text>
          <Text testID="palette-log" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <Text testID="standalone-log" class="text-xs font-bold text-foreground">
            {`StandaloneCloses: ${standaloneCloses()}`}
          </Text>
        </View>

        {/* 1. Uncontrolled default (side="bottom", grabber=true, showCloseButton=false, closeOnSwipe=true) */}
        <View class="flex flex-row flex-wrap gap-3">
          <Drawer
            onOpenChange={(next) => {
              uncontrolledChanges.update((n) => n + 1);
              uncontrolledLast.set(next ? "open" : "closed");
            }}
          >
            <DrawerTrigger testID="trigger-default">Open Bottom Drawer</DrawerTrigger>
            <DrawerContent
              testID="drawer-default"
              closeButtonTestID="close-x-default"
              onCancel={() => cancelCount.update((n) => n + 1)}
            >
              <DrawerHeader testID="drawer-default-header">
                <DrawerTitle>Move Goal</DrawerTitle>
                <DrawerDescription>
                  Set your daily activity goal inside the bottom drawer.
                </DrawerDescription>
              </DrawerHeader>
              <View testID="drawer-default-body" class="gap-3">
                <Text class="text-sm text-foreground">
                  Default bottom drawer content body.
                </Text>
                <Button
                  testID="drawer-inner-action"
                  class="self-start px-3 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  onPress={() => innerClicks.update((n) => n + 1)}
                >
                  Save Goal
                </Button>
              </View>
              <DrawerFooter testID="drawer-default-footer">
                <DrawerClose testID="drawer-close-default">Cancel</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>

          {/* Background control to verify modal focus trap */}
          <Button
            testID="bg-action"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onPress={() => bgClicks.update((n) => n + 1)}
          >
            Background Action
          </Button>
        </View>

        {/* 2. Controlled 4-side Drawer with opt-in showCloseButton={true} */}
        <View class="flex flex-row flex-wrap gap-3">
          <Button
            testID="open-side-bottom"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-sm font-medium"
            onPress={() => openSide("bottom")}
          >
            Side Bottom
          </Button>
          <Button
            testID="open-side-top"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-sm font-medium"
            onPress={() => openSide("top")}
          >
            Side Top
          </Button>
          <Button
            testID="open-side-left"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-sm font-medium"
            onPress={() => openSide("left")}
          >
            Side Left
          </Button>
          <Button
            testID="open-side-right"
            class="px-3 py-2 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-sm font-medium"
            onPress={() => openSide("right")}
          >
            Side Right
          </Button>
        </View>

        <Drawer
          class="self-start"
          open={controlledOpen()}
          onOpenChange={(next) => controlledOpen.set(next)}
        >
          <DrawerTrigger testID="trigger-controlled" variant="neutral">
            Open Controlled Drawer
          </DrawerTrigger>
          <DrawerContent
            testID="drawer-controlled"
            side={activeSide()}
            showCloseButton
            closeButtonTestID="close-x-controlled"
            accessibilityLabel={`Controlled ${activeSide()} drawer`}
            onCancel={() => cancelCount.update((n) => n + 1)}
          >
            <DrawerHeader testID="drawer-controlled-header">
              <DrawerTitle>{`Docked ${activeSide()} drawer`}</DrawerTitle>
              <DrawerDescription>
                Verifies 2px inner-edge border and edge-docked layout.
              </DrawerDescription>
            </DrawerHeader>
            <View testID="drawer-controlled-body" class="gap-2">
              <Text class="text-sm text-foreground">
                {`Active side: ${activeSide()}`}
              </Text>
            </View>
            <DrawerFooter testID="drawer-controlled-footer">
              <DrawerClose testID="drawer-close-controlled">Done</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>

        {/* 3. Uncontrolled detents, controlled detent, custom closeIcon, and locked dismissal */}
        <View class="flex flex-row flex-wrap gap-3">
          <Drawer>
            <DrawerTrigger testID="trigger-detents" variant="neutral" size="sm">
              Detents Drawer
            </DrawerTrigger>
            <DrawerContent
              testID="drawer-detents"
              detents={["medium", "large"]}
              defaultDetent="medium"
              autoFocus={false}
              onDetentChange={({ detent }) => uncontrolledDetentLabel.set(formatDetent(detent))}
            >
              <DrawerHeader>
                <DrawerTitle>Detent Selector</DrawerTitle>
                <DrawerDescription>
                  Press the DrawerSwipeHandle grabber to cycle medium and large detents.
                </DrawerDescription>
              </DrawerHeader>
              <View testID="drawer-detents-body">
                <Text class="text-sm text-foreground">
                  {`Current detent: ${uncontrolledDetentLabel()}`}
                </Text>
              </View>
              <DrawerFooter>
                <DrawerClose testID="close-detents-btn">Close Detents</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>

          <Drawer>
            <DrawerTrigger testID="trigger-controlled-detent" variant="neutral" size="sm">
              Controlled Detent
            </DrawerTrigger>
            <DrawerContent
              testID="drawer-controlled-detent"
              detents={[{ fraction: 0.4 }, { fraction: 0.8 }]}
              detent={controlledDetent()}
              grabberContent={<DrawerSwipeHandle testID="custom-swipe-handle" />}
              grabberAccessibilityLabel="Adjust drawer height"
              onDetentChange={({ detent }) => controlledDetent.set(detent)}
            >
              <DrawerHeader>
                <DrawerTitle>Controlled Detent Drawer</DrawerTitle>
                <DrawerDescription>
                  Controlled detent with custom DrawerSwipeHandle testID.
                </DrawerDescription>
              </DrawerHeader>
              <View class="flex flex-row gap-2">
                <Button
                  testID="set-detent-80"
                  class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-primary text-primary-foreground text-xs font-medium"
                  onPress={() => controlledDetent.set({ fraction: 0.8 })}
                >
                  Expand 80%
                </Button>
                <Button
                  testID="set-detent-40"
                  class="px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-xs font-medium"
                  onPress={() => controlledDetent.set({ fraction: 0.4 })}
                >
                  Collapse 40%
                </Button>
              </View>
              <DrawerFooter>
                <DrawerClose testID="close-controlled-detent-btn">Done</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>

          <Drawer>
            <DrawerTrigger testID="trigger-custom-icon" variant="neutral" size="sm">
              Opt-in Close Icon
            </DrawerTrigger>
            <DrawerContent
              testID="drawer-custom-icon"
              side="left"
              showCloseButton
              closeIcon={<Icon icon={ArrowLeft} size={16} />}
              closeButtonAccessibilityLabel="Dismiss drawer"
              closeButtonTestID="close-custom-icon"
            >
              <DrawerHeader>
                <DrawerTitle>Navigation Drawer</DrawerTitle>
                <DrawerDescription>Uses opt-in showCloseButton with ArrowLeft.</DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <DrawerClose testID="close-custom-btn">Close</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>

          <Drawer>
            <DrawerTrigger testID="trigger-locked" variant="neutral" size="sm">
              Locked Drawer
            </DrawerTrigger>
            <DrawerContent
              testID="drawer-locked"
              closeOnEscape={false}
              closeOnBackdropPress={false}
              onCancel={() => cancelCount.update((n) => n + 1)}
            >
              <DrawerHeader>
                <DrawerTitle>Locked Drawer</DrawerTitle>
                <DrawerDescription>
                  Escape and backdrop presses fire onCancel without closing.
                </DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <DrawerClose testID="close-locked-btn">Acknowledge</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </View>

        <View class="flex flex-row flex-wrap gap-3">
          <Button
            testID="drawer-palette-emerald"
            class="self-start px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-sm font-medium"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          >
            Switch Emerald
          </Button>
          <Button
            testID="toggle-standalone-drawer"
            class="self-start px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-sm font-medium"
            onPress={() => standaloneMounted.update((v) => !v)}
          >
            Toggle Standalone
          </Button>
        </View>

        {/* 4. Standalone uncontrolled DrawerContent with defaultOpen */}
        <If when={standaloneMounted()}>
          <DrawerContent
            testID="drawer-standalone"
            defaultOpen
            showCloseButton
            closeButtonTestID="close-x-standalone"
            onOpenChange={({ open }) => {
              if (!open) standaloneCloses.update((n) => n + 1);
            }}
          >
            <DrawerHeader>
              <DrawerTitle>Standalone DefaultOpen Drawer</DrawerTitle>
              <DrawerDescription>
                Uncontrolled DrawerContent mounted without an enclosing Drawer root.
              </DrawerDescription>
            </DrawerHeader>
            <View testID="drawer-standalone-body">
              <Text class="text-sm text-foreground">Standalone drawer body.</Text>
            </View>
            <DrawerFooter>
              <DrawerClose testID="drawer-standalone-close">Close Standalone</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </If>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(DrawerFixture);
