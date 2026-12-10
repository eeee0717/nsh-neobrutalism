import { View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Tabs defaultValue="account" class="w-full max-w-[400px]">
      <TabsList class="w-full flex-nowrap gap-0">
        <TabsTrigger class="flex-1 min-w-0" value="account">Account</TabsTrigger>
        <TabsTrigger class="flex-1 min-w-0" value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>
              Make changes to your account here. Click save when you&apos;re done.
            </CardDescription>
          </CardHeader>
          <CardContent class="gap-6">
            <View class="gap-3">
              <Label>Name</Label>
              <Input defaultValue="Pedro Duarte" />
            </View>
            <View class="gap-3">
              <Label>Username</Label>
              <Input defaultValue="@peduarte" />
            </View>
          </CardContent>
          <CardFooter>
            <Button class="w-full">Save changes</Button>
          </CardFooter>
        </Card>
      </TabsContent>
      <TabsContent value="password">
        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>
              Change your password here. After saving, you&apos;ll be logged out.
            </CardDescription>
          </CardHeader>
          <CardContent class="gap-6">
            <View class="gap-3">
              <Label>Current password</Label>
              <Input masked />
            </View>
            <View class="gap-3">
              <Label>New password</Label>
              <Input masked />
            </View>
          </CardContent>
          <CardFooter>
            <Button class="w-full">Save password</Button>
          </CardFooter>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
