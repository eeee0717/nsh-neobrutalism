import { View, cleanup } from "nsh";
import { Button, Toaster, createToastManager } from "nsh-neobrutalism";

export default function Example() {
  const manager = createToastManager({ timeout: 4000 });
  cleanup(() => manager.dispose());
  return (
    <Toaster manager={manager}>
      <View class="flex-row flex-wrap gap-2">
        <Button
          variant="neutral"
          label="Show Toast"
          onPress={() => {
            manager.add({ title: "Event created", description: "Sunday, December 3 at 9:00 AM" });
          }}
        />
      </View>
    </Toaster>
  );
}
