import { Scroll, Text } from "nsh";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "nsh-neobrutalism";
import { usePreviewViewport } from "../preview-viewport";

export default function Example() {
  const viewport = usePreviewViewport();
  return (
    <Dialog>
      <DialogTrigger>Scrollable Content</DialogTrigger>
      <DialogContent class="w-[425px]">
        <DialogHeader>
          <DialogTitle>Scrollable Content</DialogTitle>
          <DialogDescription>This is a dialog with scrollable content.</DialogDescription>
        </DialogHeader>
        <Scroll style={{ height: Math.min(500, Math.max(80, viewport().height - 176)) }} contentClass="gap-4">
          <Text class="text-lg leading-none font-bold">Lorem Ipsum</Text>
          {Array.from({ length: 10 }).map(() => (
            <Text class="text-sm leading-[21px]">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
              incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
              exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure
              dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
              Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt
              mollit anim id est laborum.
            </Text>
          ))}
        </Scroll>
      </DialogContent>
    </Dialog>
  );
}
