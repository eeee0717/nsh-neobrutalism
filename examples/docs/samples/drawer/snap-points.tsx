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
import { usePreviewViewport } from "../preview-viewport";

export default function Example() {
  const viewport = usePreviewViewport();
  const peek = () => ({ height: Math.min(496, Math.floor(viewport().height * 0.8)) });
  return (
    <Drawer>
      <DrawerTrigger variant="neutral">Open Snap Drawer</DrawerTrigger>
      <DrawerContent
        grabber
        detents={[peek(), "large"]}
        defaultDetent={peek()}
        footer={<DrawerFooter><DrawerClose variant="default">Close</DrawerClose></DrawerFooter>}
      >
        <DrawerHeader>
          <DrawerTitle>Snap points</DrawerTitle>
          <DrawerDescription>Drag the drawer to snap between a compact peek and a near full-height view.</DrawerDescription>
        </DrawerHeader>
        <View class="p-4">
          <View class="h-80 rounded-(--radius) bg-secondary" />
        </View>
      </DrawerContent>
    </Drawer>
  );
}
