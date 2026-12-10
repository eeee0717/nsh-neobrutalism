import { View } from "nsh";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Dialog>
      <View>
        <DialogTrigger>Edit Profile</DialogTrigger>
        <DialogContent class="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              Make changes to your profile here. Click save when you&apos;re done.
            </DialogDescription>
          </DialogHeader>
          <View class="gap-4">
            <View class="gap-3">
              <Label>Name</Label>
              <Input defaultValue="Pedro Duarte" />
            </View>
            <View class="gap-3">
              <Label>Username</Label>
              <Input defaultValue="@peduarte" />
            </View>
          </View>
          <DialogFooter>
            <DialogClose variant="neutral">Cancel</DialogClose>
            <Button>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </View>
    </Dialog>
  );
}
