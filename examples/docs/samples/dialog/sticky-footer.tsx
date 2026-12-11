import { Scroll, Text } from "nsh";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "nsh-neobrutalism";
import { usePreviewViewport } from "../preview-viewport";

export default function Example() {
  const viewport = usePreviewViewport();
  return (
    <Dialog>
      <DialogTrigger>Sticky Footer</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Scrollable Content</DialogTitle>
          <DialogDescription>This is a dialog with scrollable content.</DialogDescription>
        </DialogHeader>
        <Scroll style={{ height: Math.min(500, Math.max(80, viewport().height - 220)) }} contentClass="gap-4">
          <Text class="text-lg leading-none font-medium">Lorem Ipsum</Text>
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
        <DialogFooter>
          <DialogClose variant="default">Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
