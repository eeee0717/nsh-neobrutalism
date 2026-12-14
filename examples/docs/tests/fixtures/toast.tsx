import { mount, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { Sparkles, Trash2 } from "nsh-icon-lucide";
import { applyPalette } from "nsh-neobrutalism/theme";
import {
  toast,
  Toaster,
  useToastManager,
  type ToastPosition,
} from "nsh-neobrutalism/toast";

const BTN_CLASS =
  "px-2.5 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-xs font-bold";

const POSITIONS: readonly ToastPosition[] = [
  "topLeft",
  "topCenter",
  "topRight",
  "bottomLeft",
  "bottomCenter",
  "bottomRight",
];

function ContextProbe() {
  const manager = useToastManager();
  return (
    <View class="flex flex-row flex-wrap gap-x-3 gap-y-1">
      <Text testID="active-count" class="text-xs font-bold text-foreground">
        {`Active: ${manager.len()}`}
      </Text>
      <Button
        testID="trigger-via-context"
        class={BTN_CLASS}
        onPress={() => {
          manager.info({
            id: "ctx-toast",
            testID: "toast-ctx",
            title: "Context toast",
            description: "Triggered through useToastManager",
            timeout: Infinity,
          });
        }}
      >
        Context Toast
      </Button>
    </View>
  );
}

function ToastFixture() {
  const position = signal<ToastPosition>("bottomRight");
  const actionCount = signal(0);
  const dismissCount = signal(0);
  const expanded = signal(false);
  const paletteLabel = signal("green");
  const customIcons = signal(false);

  let pendingResolve: ((value: string) => void) | null = null;
  let pendingReject: ((reason: Error) => void) | null = null;

  return (
    <Toaster
      testID="toast-stack"
      overlayTestID="toast-overlay"
      position={position()}
      limit={3}
      icons={
        customIcons()
          ? { success: <Icon testID="custom-success-icon" icon={Sparkles} size={18} /> }
          : undefined
      }
      closeIcon={
        customIcons() ? (
          <Icon testID="custom-close-icon" icon={Trash2} size={14} />
        ) : undefined
      }
      onExpandedChange={({ expanded: next }) => expanded.set(next)}
    >
      <View class="flex-1 bg-background p-4 gap-3">
        <View
          testID="hover-away"
          class="p-2 border-2 border-border rounded-(--radius) bg-secondary flex flex-row flex-wrap gap-x-4 gap-y-1"
        >
          <Text testID="action-count" class="text-xs font-bold text-foreground">
            {`Actions: ${actionCount()}`}
          </Text>
          <Text testID="dismiss-count" class="text-xs font-bold text-foreground">
            {`Dismissed: ${dismissCount()}`}
          </Text>
          <Text testID="expanded-state" class="text-xs font-bold text-foreground">
            {`Expanded: ${expanded() ? "yes" : "no"}`}
          </Text>
          <Text testID="position-state" class="text-xs font-bold text-foreground">
            {`Position: ${position()}`}
          </Text>
          <Text testID="palette-state" class="text-xs font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
        </View>

        <ContextProbe />

        <View class="flex flex-row flex-wrap gap-2">
          <Button
            testID="trigger-default"
            class={BTN_CLASS}
            onPress={() => {
              toast({
                id: "t-default",
                testID: "toast-default",
                title: "Event created",
                description: "Sunday, December 03 at 9:00 AM",
                timeout: Infinity,
                onDismiss: () => dismissCount.update((n) => n + 1),
              });
            }}
          >
            Default
          </Button>
          <Button
            testID="trigger-success"
            class={BTN_CLASS}
            onPress={() => {
              toast.success({
                id: "t-success",
                testID: "toast-success",
                title: "Changes saved",
                description: "All settings synced cleanly.",
                timeout: Infinity,
                onDismiss: () => dismissCount.update((n) => n + 1),
              });
            }}
          >
            Success
          </Button>
          <Button
            testID="trigger-info"
            class={BTN_CLASS}
            onPress={() => {
              toast.info({
                id: "t-info",
                testID: "toast-info",
                title: "Update available",
                description: "Version 0.2 is ready to install.",
                timeout: Infinity,
              });
            }}
          >
            Info
          </Button>
          <Button
            testID="trigger-warning"
            class={BTN_CLASS}
            onPress={() => {
              toast.warning({
                id: "t-warning",
                testID: "toast-warning",
                title: "Storage almost full",
                description: "92% of workspace quota used.",
                timeout: Infinity,
              });
            }}
          >
            Warning
          </Button>
          <Button
            testID="trigger-error"
            class={BTN_CLASS}
            onPress={() => {
              toast.error({
                id: "t-error",
                testID: "toast-error",
                title: "Deployment failed",
                description: "Could not reach build worker.",
                timeout: Infinity,
              });
            }}
          >
            Error
          </Button>
          <Button
            testID="trigger-loading"
            class={BTN_CLASS}
            onPress={() => {
              toast.loading({
                id: "t-loading",
                testID: "toast-loading",
                title: "Publishing package...",
                description: "Uploading bundle artifacts.",
              });
            }}
          >
            Loading
          </Button>
        </View>

        <View class="flex flex-row flex-wrap gap-2">
          <Button
            testID="trigger-action"
            class={BTN_CLASS}
            onPress={() => {
              toast({
                id: "t-action",
                testID: "toast-action",
                title: "Message archived",
                description: "Moved to archive folder.",
                timeout: Infinity,
                action: {
                  label: "Undo",
                  testID: "toast-action-btn",
                  onPress: () => actionCount.update((n) => n + 1),
                },
                onDismiss: () => dismissCount.update((n) => n + 1),
              });
            }}
          >
            With Action
          </Button>

          <Button
            testID="trigger-auto"
            class={BTN_CLASS}
            onPress={() => {
              toast.info({
                id: "t-auto",
                testID: "toast-auto",
                title: "Auto-hiding notice",
                description: "Dismisses after timeout.",
                timeout: 1000,
                onDismiss: () => dismissCount.update((n) => n + 1),
              });
            }}
          >
            Auto 1000ms
          </Button>

          <Button
            testID="trigger-promise"
            class={BTN_CLASS}
            onPress={() => {
              const work = new Promise<string>((resolve, reject) => {
                pendingResolve = resolve;
                pendingReject = reject;
              });
              void toast.promise(work, {
                loading: {
                  id: "t-promise",
                  testID: "toast-promise",
                  title: "Saving record...",
                  description: "Contacting server",
                },
                success: (name) => ({
                  testID: "toast-promise",
                  title: `Saved ${name}`,
                  description: "Record stored cleanly.",
                  timeout: Infinity,
                }),
                error: (err) => ({
                  testID: "toast-promise",
                  title: `Save failed: ${(err as Error).message}`,
                  description: "Please retry later.",
                  timeout: Infinity,
                }),
              });
            }}
          >
            Start Promise
          </Button>

          <Button
            testID="resolve-promise"
            class={BTN_CLASS}
            onPress={() => {
              const fn = pendingResolve;
              pendingResolve = null;
              pendingReject = null;
              fn?.("Invoice #42");
            }}
          >
            Resolve Promise
          </Button>

          <Button
            testID="reject-promise"
            class={BTN_CLASS}
            onPress={() => {
              const fn = pendingReject;
              pendingResolve = null;
              pendingReject = null;
              fn?.(new Error("network offline"));
            }}
          >
            Reject Promise
          </Button>

          <Button
            testID="toggle-custom-icons"
            class={BTN_CLASS}
            onPress={() => customIcons.update((v) => !v)}
          >
            Toggle Custom Icons
          </Button>

          <Button
            testID="dismiss-all"
            class={BTN_CLASS}
            onPress={() => toast.dismissAll()}
          >
            Dismiss All
          </Button>

          <Button
            testID="palette-emerald"
            class={BTN_CLASS}
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          >
            Palette Emerald
          </Button>
        </View>

        <View class="flex flex-row flex-wrap gap-2">
          {POSITIONS.map((pos) => (
            <Button
              testID={`pos-${pos}`}
              class={BTN_CLASS}
              onPress={() => position.set(pos)}
            >
              {pos}
            </Button>
          ))}
        </View>
      </View>
    </Toaster>
  );
}

applyPalette();
mount(ToastFixture);
