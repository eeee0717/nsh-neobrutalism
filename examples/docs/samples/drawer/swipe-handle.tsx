import { View } from "nsh";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Drawer>
      <DrawerTrigger variant="neutral">Open Drawer</DrawerTrigger>
      <DrawerContent grabber>
        <DrawerHeader>
          <DrawerTitle>Drawer</DrawerTitle>
          <DrawerDescription>Drawer with a swipe handle.</DrawerDescription>
        </DrawerHeader>
        <View class="p-4">
          <View class="h-80 rounded-(--radius) bg-secondary" />
        </View>
        <DrawerFooter>
          <DrawerClose variant="default">Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
