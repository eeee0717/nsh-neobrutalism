import { View, windowSize } from "nsh";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Input,
  Label,
} from "nsh-neobrutalism";

function ProfileFields() {
  return (
    <View class="gap-6">
      <View class="gap-3"><Label>Email</Label><Input defaultValue="shadcn@example.com" /></View>
      <View class="gap-3"><Label>Username</Label><Input defaultValue="@shadcn" /></View>
    </View>
  );
}

export default function Example() {
  return (
    <View>
      {() =>
        windowSize().width >= 480 ? (
          <Dialog>
            <DialogTrigger variant="neutral">Edit Profile</DialogTrigger>
            <DialogContent class="max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>Make changes to your profile here. Click save when you&apos;re done.</DialogDescription>
              </DialogHeader>
              <ProfileFields />
              <DialogClose variant="default">Save changes</DialogClose>
            </DialogContent>
          </Dialog>
        ) : (
          <Drawer>
            <DrawerTrigger variant="neutral">Edit Profile</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Edit profile</DrawerTitle>
                <DrawerDescription>Make changes to your profile here. Click save when you&apos;re done.</DrawerDescription>
              </DrawerHeader>
              <View class="px-4"><ProfileFields /></View>
              <DrawerFooter>
                <DrawerClose variant="default">Save changes</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        )
      }
    </View>
  );
}
