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
      <DrawerTrigger variant="neutral">Open Left Drawer</DrawerTrigger>
      <DrawerContent side="left">
        <DrawerHeader>
          <DrawerTitle>Move Goal</DrawerTitle>
          <DrawerDescription>Set your daily activity goal.</DrawerDescription>
        </DrawerHeader>
        <View class="flex-1 p-4">
          <View class="flex-1 rounded-(--radius) bg-secondary" />
        </View>
        <DrawerFooter>
          <DrawerClose variant="default">Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
