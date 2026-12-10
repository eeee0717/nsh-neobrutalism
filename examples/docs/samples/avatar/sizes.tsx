import { View } from "nsh";
import { Avatar } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex flex-wrap items-center gap-2 grayscale">
      <Avatar name="CN" src="https://github.com/shadcn.png" size="sm" />
      <Avatar name="CN" src="https://github.com/shadcn.png" />
      <Avatar name="CN" src="https://github.com/shadcn.png" size="lg" />
    </View>
  );
}
