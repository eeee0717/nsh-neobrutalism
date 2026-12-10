import { Animated, createAnimatedValue, Overlay, platform, reduceMotion, View, signal } from "nsh";
import { Drawer, DrawerClose, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "nsh-neobrutalism";
import { usePreviewViewport } from "../preview-viewport";

export default function Example() {
  const open = signal(false);
  const visible = signal(false);
  const viewport = usePreviewViewport();
  const width = () => Math.min(384, viewport().width * 0.75);
  const offset = createAnimatedValue(0);
  const slide = offset.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
    extrapolateLeft: "clamp",
    extrapolateRight: "extend",
  });

  function move(toValue: number, onFinish?: () => void) {
    if (reduceMotion()) {
      offset.set(toValue);
      onFinish?.();
      return;
    }
    void Animated.timing(offset, {
      toValue,
      duration: 450,
      easing: [0.22, 1, 0.36, 1],
    }).start(({ finished }) => { if (finished) onFinish?.(); });
  }

  function changeOpen(next: boolean) {
    if (open() === next) return;
    open.set(next);
    if (next && !visible()) {
      offset.set(width());
      visible.set(true);
    }
    move(next ? 0 : width(), () => { if (!open()) visible.set(false); });
  }

  return (
    <Drawer open={open()} onOpenChange={changeOpen}>
      <DrawerTrigger variant="neutral">Non Modal</DrawerTrigger>
      <If when={visible()}>
        <Overlay
          testID="non-modal-drawer"
          role="region"
          accessibilityLabel="Non Modal Drawer"
          anchor={platform.os === "web" ? { x: 0, y: 0 } : undefined}
          onCancel={() => changeOpen(false)}
          pan={open() ? { x: offset } : undefined}
          onPanEnd={({ cancelled, translation, velocity }) => {
            if (!open()) return;
            if (!cancelled && (translation.x > width() * 0.3 || velocity.x > 800)) changeOpen(false);
            else move(0);
          }}
          class="top-0 right-0 rounded-l-(--radius) border-l-2 border-border bg-background"
          style={{ width: width(), height: viewport().height, transform: [{ translateX: slide }] }}
        >
          <DrawerHeader><DrawerTitle>Non Modal Drawer</DrawerTitle></DrawerHeader>
          <View class="flex-1 p-4"><View class="flex-1 rounded-(--radius) bg-secondary" /></View>
          <DrawerFooter><DrawerClose variant="default">Close</DrawerClose></DrawerFooter>
        </Overlay>
      </If>
    </Drawer>
  );
}
