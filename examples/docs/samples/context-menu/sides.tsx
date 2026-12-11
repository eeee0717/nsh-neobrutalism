import { signal, Text, View, type Placement, type Point, type ViewRef } from "nsh";
import { ContextMenuGroup, ContextMenuItem, DropdownMenu } from "nsh-neobrutalism";

const sides = ["top", "right", "bottom", "left"] as const;

function SideExample(props: { side: Placement }) {
  const point = signal<Point>({ x: 0, y: 0 });
  const open = signal(false);
  let touchPress = false;
  let keyboardOpen = false;
  let target: ViewRef | undefined;
  let firstItem: ViewRef | undefined;

  function show(position: Point, fromKeyboard = false) {
    if (open()) return;
    keyboardOpen = fromKeyboard;
    point.set(position);
    open.set(true);
  }

  return (
    <View
      ref={(view) => { target = view; }}
      class="relative aspect-video w-full items-center justify-center rounded-(--radius) border-2 border-dashed border-border select-none"
      focusable
      accessibilityState={{ hasPopup: true, expanded: open() }}
      onContextMenu={({ position, pointerType }) => show(position, pointerType == null)}
      onTouchStart={({ pointerType }) => { touchPress = pointerType !== "mouse"; }}
      onLongPress={({ position }) => {
        if (touchPress) show(position);
      }}
    >
      <Text class="text-center text-sm pointer-coarse:hidden">{`Right click (${props.side})`}</Text>
      <Text class="hidden text-center text-sm pointer-coarse:flex">{`Long press (${props.side})`}</Text>
      <DropdownMenu
        class="absolute size-px"
        style={{ left: point().x - 2, top: point().y - 2 }}
        trigger={<View class="size-px" style={{ pointerEvents: "none" }} focusable={false} accessibilityElementsHidden />}
        open={open()}
        placement={props.side}
        presentation="popover"
        popupClass="min-w-32"
        offset={1}
        onOpen={() => {
          if (keyboardOpen) firstItem?.focus();
        }}
        onOpenChange={({ open: next, reason }) => {
          if (next) return;
          open.set(false);
          if (keyboardOpen && (reason === "cancel" || reason === "select")) target?.focus();
        }}
      >
        <ContextMenuGroup>
          <ContextMenuItem ref={(view) => { firstItem = view; }}>Back</ContextMenuItem>
          <ContextMenuItem>Forward</ContextMenuItem>
          <ContextMenuItem>Reload</ContextMenuItem>
        </ContextMenuGroup>
      </DropdownMenu>
    </View>
  );
}

export default function Example() {
  return (
    <View class="grid w-full max-w-sm grid-cols-2 gap-4">
      {sides.map((side) => <SideExample side={side} />)}
    </View>
  );
}
