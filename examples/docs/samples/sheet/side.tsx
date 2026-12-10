import { Text, View } from "nsh";
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "nsh-neobrutalism";

const SHEET_SIDES = ["top", "right", "bottom", "left"] as const;

export default function Example() {
  return (
    <View class="flex-row flex gap-2">
      {SHEET_SIDES.map((side) => (
        <Sheet>
          <SheetTrigger variant="noShadow">{side}</SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Edit profile</SheetTitle>
              <SheetDescription>
                Make changes to your profile here. Click save when you&apos;re done.
              </SheetDescription>
            </SheetHeader>
            <View class="px-4">
              <Text class="mb-4 text-lg leading-none font-medium">Lorem Ipsum</Text>
              {Array.from({ length: 10 }).map((_, index) => (
                <Text class="mb-4 leading-normal">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
                  incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
                  exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute
                  irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
                  pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui
                  officia deserunt mollit anim id est laborum.
                </Text>
              ))}
            </View>
            <SheetFooter>
              <Button>Save changes</Button>
              <SheetClose variant="neutral">Cancel</SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </View>
  );
}
