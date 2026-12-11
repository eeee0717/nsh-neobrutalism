import { Tabs, TabsList, TabsTrigger } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Tabs defaultValue="account" orientation="vertical" class="w-fit">
      <TabsList>
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
