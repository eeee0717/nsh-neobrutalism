import { signal, Text, View, type KeyEvent } from "nsh";
import { ResizablePanel, ResizablePanelGroup } from "nsh-neobrutalism";

const horizontalKeys = ["ArrowLeft", "ArrowRight"];
const verticalKeys = ["ArrowUp", "ArrowDown"];
const minWidth = 56;
const minHeight = 32;

function resizeWithKey(
  event: KeyEvent,
  keys: string[],
  size: number,
  available: number,
  minimum: number,
  setSize: (size: number) => void,
) {
  const direction = keys.indexOf(event.key);
  if (direction === -1 || available < minimum * 2) return;
  const next = size + (direction === 0 ? -1 : 1) * available * 0.05;
  setSize(Math.max(minimum, Math.min(available - minimum, next)));
}

export default function Example() {
  const leftSize = signal<number>();
  const topSize = signal(50);
  let width = 0;
  let leftWidth = 0;
  let height = 0;
  let topHeight = 0;

  return (
    <View class="w-full max-w-md h-[204px] border-2 border-border rounded-(--radius) shadow-[4px_4px_0_0_var(--border)]">
      <ResizablePanelGroup
        axis="horizontal"
        class="flex-1"
        onLayout={({ bounds }) => { width = bounds.size.width; }}
        onResize={({ sizes }) => leftSize.set(sizes[0])}
      >
        <ResizablePanel
          size={leftSize()}
          minSize={minWidth}
          onLayout={({ bounds }) => { leftWidth = bounds.size.width; }}
          class="items-center justify-center bg-background"
        >
          <View
            focusable
            role="group"
            accessibilityLabel="Resize left and right panels"
            captureKeys={horizontalKeys}
            onKeyDown={(event) => resizeWithKey(event, horizontalKeys, leftWidth, width, minWidth, leftSize.set)}
            class="absolute inset-y-1 right-0.5 w-0.5 pointer-events-none focus-visible:bg-border"
          />
          <Text class="text-base font-medium text-foreground">One</Text>
        </ResizablePanel>
        <ResizablePanel minSize={minWidth}>
          <ResizablePanelGroup
            axis="vertical"
            class="flex-1"
            onLayout={({ bounds }) => { height = bounds.size.height; }}
            onResize={({ sizes }) => topSize.set(sizes[0])}
          >
            <ResizablePanel
              size={topSize()}
              minSize={minHeight}
              onLayout={({ bounds }) => { topHeight = bounds.size.height; }}
              class="items-center justify-center bg-background"
            >
              <View
                focusable
                role="group"
                accessibilityLabel="Resize upper and lower panels"
                captureKeys={verticalKeys}
                onKeyDown={(event) => resizeWithKey(event, verticalKeys, topHeight, height, minHeight, topSize.set)}
                class="absolute inset-x-1 bottom-0.5 h-0.5 pointer-events-none focus-visible:bg-border"
              />
              <Text class="text-base font-medium text-foreground">Two</Text>
            </ResizablePanel>
            <ResizablePanel minSize={minHeight} class="items-center justify-center bg-background">
              <Text class="text-base font-medium text-foreground">Three</Text>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </View>
  );
}
