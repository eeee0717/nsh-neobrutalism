import { cleanup } from "nsh";
import { Button, Toaster, createToastManager } from "nsh-neobrutalism";

export default function Example() {
  const manager = createToastManager({ timeout: 4000 });
  cleanup(() => manager.dispose());
  return (
    <Toaster manager={manager} overlayTestID="docs-toast-viewport">
      <Button
        label="Show Toast"
        onPress={() => {
          manager.add({
            title: "Event created",
            description: "Sunday, December 3 at 9:00 AM",
            action: { label: "Undo", onPress: () => {} },
          });
        }}
      />
    </Toaster>
  );
}
