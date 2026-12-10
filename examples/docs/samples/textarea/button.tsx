import { View } from "nsh";
import { Button, Textarea } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="w-full max-w-xs gap-2">
      <Textarea placeholder="Type your message here." />
      <Button>Send message</Button>
    </View>
  );
}
