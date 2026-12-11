import { View, cleanup } from "nsh";
import { Button, Toaster, createToastManager } from "nsh-neobrutalism";

export default function Example() {
  const manager = createToastManager({ timeout: 4000 });
  cleanup(() => manager.dispose());
  return (
    <Toaster manager={manager} overlayTestID="docs-toast-viewport">
      <View class="flex-row flex-wrap gap-2">
        <Button
          variant="neutral"
          label="Show Toast"
          onPress={() => {
            manager.add({
              title: "Event created",
              action: { label: "Undo", onPress: () => manager.add({ title: "Message restored" }) },
            });
          }}
        />
      </View>
    </Toaster>
  );
}
