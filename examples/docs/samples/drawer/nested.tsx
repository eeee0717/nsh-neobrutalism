import { reduceMotion, signal, View, type ViewStyle } from "nsh";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "nsh-neobrutalism";
import { usePreviewViewport } from "../preview-viewport";

const layers = [
  ["Drawer", "Open another drawer from the same direction."],
  ["Nested Drawer", "The parent drawer stays mounted behind this one."],
  ["Third Drawer", "Two drawers are stacked behind this one."],
  ["Fourth Drawer", "This is the frontmost drawer in the stack."],
] as const;

function DrawerLayer(props: { level: number; depth: () => number; setDepth: (depth: number) => void; narrow: () => boolean }) {
  const [title, description] = layers[props.level];
  const behind = () => Math.max(0, props.depth() - props.level);
  const panelStyle = (): ViewStyle => {
    const offset = behind();
    return {
      scale: 1 - offset * 0.05,
      transformOrigin: props.narrow() ? "center top" : "right center",
      transform: props.narrow()
        ? [{ translateY: -16 * offset }]
        : [{ translateX: -(16 + 384 * 0.05) * offset }],
      filter: offset ? "brightness(0.95)" : "none",
      transitionProperty: "transform, scale, filter",
      transitionDuration: reduceMotion() ? 0 : 240,
    };
  };
  return (
    <Drawer
      open={props.depth() >= props.level}
      onOpenChange={open => props.setDepth(open ? props.level : props.level - 1)}
      class="items-stretch"
    >
      <DrawerTrigger variant="neutral" class={props.level === 0 ? undefined : "w-full"}>{`Open ${title}`}</DrawerTrigger>
      <DrawerContent
        side={props.narrow() ? "bottom" : "right"}
        grabber={props.narrow()}
        popupStyle={panelStyle()}
        backdropStyle={props.level > 0 ? { backgroundColor: "transparent" } : undefined}
      >
        <View class={props.narrow() ? undefined : "flex-1"} style={{ opacity: behind() ? 0 : 1 }}>
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
          </DrawerHeader>
          <View class={props.narrow() ? "p-4" : "flex-1 p-4"}>
            <View class={props.narrow() ? "w-full aspect-video bg-secondary" : "flex-1 bg-secondary"} />
          </View>
          <DrawerFooter>
            {props.level + 1 < layers.length && <DrawerLayer level={props.level + 1} depth={props.depth} setDepth={props.setDepth} narrow={props.narrow} />}
            <DrawerClose>Close</DrawerClose>
          </DrawerFooter>
        </View>
      </DrawerContent>
    </Drawer>
  );
}

export default function Example() {
  const depth = signal(-1);
  const viewport = usePreviewViewport();
  const narrow = () => viewport().width < 768;
  return <DrawerLayer level={0} depth={depth} setDepth={depth.set} narrow={narrow} />;
}
