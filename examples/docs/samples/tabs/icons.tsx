import { Icon } from "nsh-icon";
import { AppWindow, Code } from "nsh-icon-lucide";
import { Tabs, TabsList, TabsTrigger } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Tabs defaultValue="preview" class="w-fit">
      <TabsList>
        <TabsTrigger value="preview">
          <Icon icon={AppWindow} size={16} />
          Preview
        </TabsTrigger>
        <TabsTrigger value="code">
          <Icon icon={Code} size={16} />
          Code
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
