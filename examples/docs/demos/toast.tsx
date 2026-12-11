import { cleanup, signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  createToastManager,
  Toaster,
  type ToastPosition,
} from "nsh-neobrutalism";

const POSITIONS: readonly ToastPosition[] = [
  "topLeft",
  "topCenter",
  "topRight",
  "bottomLeft",
  "bottomCenter",
  "bottomRight",
];

/** Isolated Showcase demo for `Toast` covering all 6 variants, `promise()`, actions, and all 6 positions. */
export function ToastDemo() {
  const manager = createToastManager({ timeout: 4000, limit: 3 });
  const position = signal<ToastPosition>("bottomRight");
  const actionCount = signal(0);

  cleanup(() => {
    manager.dispose();
  });

  const triggerPromise = (shouldFail: boolean) => {
    const work = new Promise<string>((resolve, reject) => {
      setTimeout(() => {
        if (shouldFail) {
          reject(new Error("Build worker unreachable"));
        } else {
          resolve("nsh-neobrutalism@0.2.0");
        }
      }, 900);
    });

    void manager.promise(work, {
      loading: {
        title: shouldFail ? "Deploying release..." : "Publishing release...",
        description: "Uploading bundle artifacts.",
      },
      success: (pkg) => ({
        title: `Published ${pkg}`,
        description: "Package is now live.",
      }),
      error: (err) => ({
        title: "Publish failed",
        description: (err as Error).message,
      }),
    });
  };

  return (
    <Toaster manager={manager} position={position()} limit={3}>
      <View testID="demo-toast" class="gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Toast Variants & Actions</CardTitle>
            <CardDescription>
              Stacked Neobrutalist notifications with hover-to-pause, Escape dismissal, swipe-to-dismiss, and 4px shadow clearance.
            </CardDescription>
          </CardHeader>
          <CardContent class="gap-4">
            <View class="flex flex-row flex-wrap gap-3">
              <Button
                testID="demo-toast-default"
                size="sm"
                label="Default"
                onPress={() => {
                  manager.add({
                    title: "Event created",
                    description: "Sunday, December 03 at 9:00 AM",
                  });
                }}
              />
              <Button
                testID="demo-toast-success"
                size="sm"
                variant="neutral"
                label="Success"
                onPress={() => {
                  manager.success({
                    title: "Changes saved",
                    description: "Workspace settings updated cleanly.",
                  });
                }}
              />
              <Button
                testID="demo-toast-info"
                size="sm"
                variant="neutral"
                label="Info"
                onPress={() => {
                  manager.info({
                    title: "Update available",
                    description: "Version 0.2 overlays are ready.",
                  });
                }}
              />
              <Button
                testID="demo-toast-warning"
                size="sm"
                variant="neutral"
                label="Warning"
                onPress={() => {
                  manager.warning({
                    title: "Storage almost full",
                    description: "92% of workspace quota used.",
                  });
                }}
              />
              <Button
                testID="demo-toast-error"
                size="sm"
                variant="neutral"
                label="Error"
                onPress={() => {
                  manager.error({
                    title: "Deployment failed",
                    description: "Could not reach build worker.",
                  });
                }}
              />
              <Button
                testID="demo-toast-loading"
                size="sm"
                variant="neutral"
                label="Loading"
                onPress={() => {
                  manager.loading({
                    title: "Syncing changes...",
                    description: "Waiting for remote confirmation.",
                  });
                }}
              />
              <Button
                testID="demo-toast-action"
                size="sm"
                variant="reverse"
                label="With Action"
                onPress={() => {
                  manager.add({
                    title: "Message archived",
                    description: "Moved to archive folder.",
                    action: {
                      label: "Undo",
                      onPress: () => actionCount.update((n) => n + 1),
                    },
                  });
                }}
              />
              <Button
                testID="demo-toast-dismiss-all"
                size="sm"
                variant="noShadow"
                label="Dismiss All"
                onPress={() => manager.dismissAll()}
              />
            </View>
            <View class="flex flex-row flex-wrap gap-4">
              <Text class="text-xs font-bold text-foreground">
                {`Active toasts: ${manager.len()}`}
              </Text>
              <Text class="text-xs font-bold text-foreground">
                {`Undo actions: ${actionCount()}`}
              </Text>
            </View>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Promise Lifecycle</CardTitle>
            <CardDescription>
              Transitions a single toast in place from spinning loading state to success or error.
            </CardDescription>
          </CardHeader>
          <CardContent class="flex flex-row flex-wrap gap-3">
            <Button
              testID="demo-toast-promise-ok"
              size="sm"
              label="Promise (Resolve)"
              onPress={() => triggerPromise(false)}
            />
            <Button
              testID="demo-toast-promise-err"
              size="sm"
              variant="neutral"
              label="Promise (Reject)"
              onPress={() => triggerPromise(true)}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Toaster Position</CardTitle>
            <CardDescription>
              Switch viewport anchor across all 6 positions (centered edges use left-0 right-0 items-center).
            </CardDescription>
          </CardHeader>
          <CardContent class="gap-3">
            <View class="flex flex-row flex-wrap gap-2">
              {POSITIONS.map((pos) => (
                <Button
                  testID={`demo-toast-pos-${pos}`}
                  size="xs"
                  variant={position() === pos ? "default" : "neutral"}
                  label={pos}
                  onPress={() => position.set(pos)}
                />
              ))}
            </View>
            <Text class="text-xs font-medium text-foreground">
              {`Current position: ${position()}`}
            </Text>
          </CardContent>
        </Card>
      </View>
    </Toaster>
  );
}
