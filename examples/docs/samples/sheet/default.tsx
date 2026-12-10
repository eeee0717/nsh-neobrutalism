import { View, type InputRef } from "nsh";
import {
  Button,
  Input,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "nsh-neobrutalism";

export default function Example() {
  let name: InputRef | undefined;
  let username: InputRef | undefined;

  return (
    <Sheet>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>
            Make changes to your profile here. Click save when you&apos;re done.
          </SheetDescription>
        </SheetHeader>
        <View class="flex-col flex-1 gap-6 px-4">
          <View class="gap-3">
            <Label targetRef={() => name}>Name</Label>
            <Input ref={view => { name = view }} accessibilityLabel="Name" defaultValue="Pedro Duarte" />
          </View>
          <View class="gap-3">
            <Label targetRef={() => username}>Username</Label>
            <Input ref={view => { username = view }} accessibilityLabel="Username" defaultValue="@peduarte" />
          </View>
        </View>
        <SheetFooter>
          <Button>Save changes</Button>
          <SheetClose variant="neutral">Close</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
