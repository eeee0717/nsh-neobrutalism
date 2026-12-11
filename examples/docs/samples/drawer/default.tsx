import { View } from "nsh";
import {
  Button,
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
      <DrawerTrigger>Open</DrawerTrigger>
      <DrawerContent>
        <View class="self-center w-[300px] max-w-full">
          <DrawerHeader>
            <DrawerTitle>Are you absolutely sure?</DrawerTitle>
            <DrawerDescription>This action cannot be undone.</DrawerDescription>
          </DrawerHeader>
        </View>
        <DrawerFooter class="self-center w-[300px] max-w-full flex-row">
          <Button variant="noShadow" class="flex-1">Submit</Button>
          <DrawerClose variant="noShadow" class="flex-1 bg-secondary">Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
