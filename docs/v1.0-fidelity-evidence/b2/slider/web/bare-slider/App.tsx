import { mount, Text, View } from "nsh";
import { Slider } from "nsh/base";

function DirectionCase(props: { direction: "ltr" | "rtl" }) {
  return (
    <View testID={`ancestor-${props.direction}`} style={{ direction: props.direction }} class="w-full gap-3">
      <Text>{`Ancestor ${props.direction}`}</Text>
      <View class="flex-row gap-3">
        <Text testID={`first-${props.direction}`}>First</Text>
        <Text testID={`second-${props.direction}`}>Second</Text>
      </View>
      <Slider
        accessibilityLabel={`Slider ${props.direction}`}
        class="w-full"
        defaultValue={50}
        min={0}
        max={100}
        step={5}
        trackClass="w-full h-8 justify-center"
        indicatorClass="w-full h-2 rounded-full bg-gray-300"
        rangeClass="bg-blue-500"
        thumbClass="size-5 rounded-full bg-white border-2 border-black"
      />
    </View>
  );
}

function App() {
  return (
    <View class="flex-1 p-8 gap-8 bg-white">
      <DirectionCase direction="ltr" />
      <DirectionCase direction="rtl" />
    </View>
  );
}

mount(App);
