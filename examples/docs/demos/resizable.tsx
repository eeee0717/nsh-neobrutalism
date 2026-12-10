import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ResizablePanel,
  ResizablePanelGroup,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `ResizablePanelGroup`, `ResizablePanel`, and `ResizableHandle`. */
export function ResizableDemo() {
  const horizSizes = signal<number[]>([180, 320]);
  const vertSizes = signal<number[]>([96, 144]);
  const showInspector = signal(true);

  return (
    <View testID="demo-resizable" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Horizontal Split with Grip Handle</CardTitle>
          <CardDescription>
            Drag the GripVertical handle to resize panes within minSize/maxSize constraints.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text class="text-xs font-bold text-foreground">
            {`Pane widths: ${horizSizes().map((s) => `${Math.round(s)}px`).join(" | ")}`}
          </Text>
          <View class="h-44 w-full">
            <ResizablePanelGroup
              testID="demo-resizable-horizontal"
              axis="horizontal"
              withHandle
              onResize={({ sizes }) => horizSizes.set(sizes)}
            >
              <ResizablePanel
                size={180}
                minSize={110}
                maxSize={280}
                class="bg-primary p-4 justify-center"
              >
                <Text class="text-sm font-bold text-primary-foreground">Navigation</Text>
                <Text class="text-xs text-primary-foreground">110px – 280px</Text>
              </ResizablePanel>
              <ResizablePanel minSize={160} class="bg-background p-4 justify-center">
                <Text class="text-sm font-bold text-foreground">Workspace</Text>
                <Text class="text-xs text-foreground">Flexible main editor pane</Text>
              </ResizablePanel>
            </ResizablePanelGroup>
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vertical &amp; Fixed / Toggleable Panes</CardTitle>
          <CardDescription>
            Supports vertical axis, fixed sidebar widths, dynamic visibility, and disabled lock.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="flex flex-row items-center gap-3">
            <Button
              size="sm"
              variant="neutral"
              label={showInspector() ? "Hide Inspector" : "Show Inspector"}
              onPress={() => showInspector.update((v) => !v)}
            />
            <Text class="text-xs font-bold text-foreground">
              {`Vertical heights: ${vertSizes().map((s) => `${Math.round(s)}px`).join(" | ")}`}
            </Text>
          </View>

          <View class="h-56 w-full">
            <ResizablePanelGroup testID="demo-resizable-nested" axis="horizontal" withHandle>
              <ResizablePanel minSize={180} class="bg-background">
                <ResizablePanelGroup
                  axis="vertical"
                  withHandle
                  onResize={({ sizes }) => vertSizes.set(sizes)}
                  class="border-0 rounded-none shadow-none"
                >
                  <ResizablePanel
                    size={96}
                    minSize={60}
                    maxSize={150}
                    class="bg-secondary p-3 justify-center"
                  >
                    <Text class="text-xs font-bold text-foreground">Top Viewport</Text>
                  </ResizablePanel>
                  <ResizablePanel minSize={60} class="bg-background p-3 justify-center">
                    <Text class="text-xs font-bold text-foreground">Console Output</Text>
                  </ResizablePanel>
                </ResizablePanelGroup>
              </ResizablePanel>
              <ResizablePanel
                size={150}
                minSize={110}
                fixed
                visible={showInspector()}
                class="bg-primary p-4 justify-center"
              >
                <Text class="text-xs font-bold text-primary-foreground">Fixed Inspector</Text>
              </ResizablePanel>
            </ResizablePanelGroup>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
