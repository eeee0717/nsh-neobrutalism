import { Text, View } from "nsh";
import { ResizablePanel, ResizablePanelGroup } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="w-full max-w-md h-48 border-2 border-border rounded-(--radius)">
      <ResizablePanelGroup axis="horizontal" withHandle>
        <ResizablePanel minSize={60} class="items-center justify-center bg-background">
          <Text>One</Text>
        </ResizablePanel>
        <ResizablePanel minSize={80}>
          <ResizablePanelGroup axis="vertical" withHandle>
            <ResizablePanel class="items-center justify-center bg-background">
              <Text>Two</Text>
            </ResizablePanel>
            <ResizablePanel class="items-center justify-center bg-background">
              <Text>Three</Text>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </View>
  );
}
