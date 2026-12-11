import { Tabs, TabsList, TabsTrigger } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Tabs defaultValue="home" class="w-fit">
      <TabsList>
        <TabsTrigger value="home">Home</TabsTrigger>
        <TabsTrigger value="settings" disabled>
          Disabled
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
