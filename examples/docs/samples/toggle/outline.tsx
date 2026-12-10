import { View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic } from "nsh-icon-lucide";
import { Toggle } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="flex-row flex items-center gap-2">
      <Toggle variant="outline" accessibilityLabel="Toggle bold" defaultPressed>
        <Icon icon={Bold} size={16} />
        Bold
      </Toggle>
      <Toggle variant="outline" accessibilityLabel="Toggle italic">
        <Icon icon={Italic} size={16} />
        Italic
      </Toggle>
    </View>
  );
}
