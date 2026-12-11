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
          label="Create Event"
          onPress={() => {
            void manager.promise(
              new Promise<string>((resolve) => setTimeout(() => resolve("Event created"), 750)),
              { loading: "Creating event", success: (value) => value, error: "Could not save" },
            );
          }}
        />
      </View>
    </Toaster>
  );
}
