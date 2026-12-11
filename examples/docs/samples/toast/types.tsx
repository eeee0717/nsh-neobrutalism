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
          label="Default"
          onPress={() => manager.add({ title: "Event has been created." })}
        />
        <Button
          variant="neutral"
          label="Success"
          onPress={() => {
            manager.success({ title: "Success notification" });
          }}
        />
        <Button
          variant="neutral"
          label="Info"
          onPress={() => {
            manager.info({ title: "Info notification" });
          }}
        />
        <Button
          variant="neutral"
          label="Warning"
          onPress={() => {
            manager.warning({ title: "Warning notification" });
          }}
        />
        <Button
          variant="neutral"
          label="Error"
          onPress={() => {
            manager.error({ title: "Error notification" });
          }}
        />
      </View>
    </Toaster>
  );
}
