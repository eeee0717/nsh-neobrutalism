import { mount, Scroll, signal, Text, View } from "nsh";
import {
  applyPalette,
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "nsh-neobrutalism";

function ShortWindowDemos() {
  const sheet = signal(false);
  return (
    <Scroll class="flex-1">
      <Button testID="switch-to-sheet" label="Sheet" onPress={() => sheet.set(true)} />
      {() =>
        sheet() ? (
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
                <View
                  testID="demo-sheet-pinned-footer"
                  class="px-6 py-3 border-t-2 border-border bg-secondary flex-row justify-between items-center"
                >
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
        ) : (
          <Drawer>
            <DrawerTrigger testID="demo-drawer-open" size="sm">
              Open Drawer
            </DrawerTrigger>
            <DrawerContent
              detents={["medium", "large"]}
              defaultDetent="medium"
              footer={
                <DrawerFooter>
                  <DrawerClose variant="neutral" size="sm">Cancel</DrawerClose>
                  <DrawerClose variant="default" size="sm">Submit</DrawerClose>
                </DrawerFooter>
              }
            >
              <DrawerHeader>
                <DrawerTitle>Move Goal</DrawerTitle>
                <DrawerDescription>
                  Set your daily activity goal. Press or drag the grabber to switch detents.
                </DrawerDescription>
              </DrawerHeader>
            </DrawerContent>
          </Drawer>
        )
      }
    </Scroll>
  );
}

applyPalette();
mount(ShortWindowDemos);
