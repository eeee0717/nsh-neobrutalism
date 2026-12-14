import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon } from "nsh-icon";
import { TriangleAlert } from "nsh-icon-lucide";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "nsh-neobrutalism/alert-dialog";
import { applyPalette } from "nsh-neobrutalism/theme";

function AlertDialogFixture() {
  const uncontrolledState = signal("closed");
  const actionCount = signal(0);
  const cancelBtnCount = signal(0);
  const blockedCancelCount = signal(0);
  const controlledOpen = signal(false);
  const smOpen = signal(false);
  const stayOpenCount = signal(0);
  const stayOpen = signal(false);
  const paletteLabel = signal("green");

  return (
    <View class="flex-1 bg-secondary p-6 gap-4">
      <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
        <Text testID="alert-uncontrolled-log" class="text-xs font-bold text-foreground">
          {`Uncontrolled: ${uncontrolledState()}`}
        </Text>
        <Text testID="alert-action-log" class="text-xs font-bold text-foreground">
          {`Confirmed: ${actionCount()}`}
        </Text>
        <Text testID="alert-cancel-btn-log" class="text-xs font-bold text-foreground">
          {`Cancelled: ${cancelBtnCount()}`}
        </Text>
        <Text testID="alert-blocked-log" class="text-xs font-bold text-foreground">
          {`BlockedCancel: ${blockedCancelCount()}`}
        </Text>
        <Text testID="alert-controlled-log" class="text-xs font-bold text-foreground">
          {`Controlled: ${controlledOpen() ? "open" : "closed"}`}
        </Text>
        <Text testID="alert-stay-log" class="text-xs font-bold text-foreground">
          {`StayOpenClicks: ${stayOpenCount()}`}
        </Text>
        <Text testID="alert-palette-log" class="text-xs font-bold text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>
      </View>

      <View class="flex flex-row flex-wrap gap-3">
        {/* Default size AlertDialog with AlertDialogMedia, Escape/backdrop blocked */}
        <AlertDialog onOpenChange={(open) => uncontrolledState.set(open ? "open" : "closed")}>
          <AlertDialogTrigger testID="alert-trigger-default" label="Delete Account" />
          <AlertDialogContent
            testID="alert-content-default"
            backdropTestID="alert-backdrop-default"
            onCancel={() => blockedCancelCount.update((n) => n + 1)}
          >
            <AlertDialogHeader testID="alert-header-default">
              <AlertDialogMedia testID="alert-media-default">
                <Icon icon={TriangleAlert} size={22} />
              </AlertDialogMedia>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone and permanently deletes your workspace data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter testID="alert-footer-default">
              <AlertDialogCancel
                testID="alert-cancel-default"
                label="Cancel"
                onPress={() => cancelBtnCount.update((n) => n + 1)}
              />
              <AlertDialogAction
                testID="alert-action-default"
                label="Continue"
                onPress={() => actionCount.update((n) => n + 1)}
              />
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Compact size="sm" AlertDialog with AlertDialogMedia */}
        <AlertDialog open={smOpen()} onOpenChange={(open) => smOpen.set(open)}>
          <AlertDialogTrigger
            testID="alert-trigger-sm"
            variant="neutral"
            label="Open Small Alert"
          />
          <AlertDialogContent
            testID="alert-content-sm"
            backdropTestID="alert-backdrop-sm"
            size="sm"
          >
            <AlertDialogHeader testID="alert-header-sm">
              <AlertDialogMedia testID="alert-media-sm">
                <Icon icon={TriangleAlert} size={22} />
              </AlertDialogMedia>
              <AlertDialogTitle>Reset Cache?</AlertDialogTitle>
              <AlertDialogDescription>
                Cached preview artifacts will be rebuilt on next run.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter testID="alert-footer-sm">
              <AlertDialogCancel testID="alert-cancel-sm" label="Keep" />
              <AlertDialogAction testID="alert-action-sm" label="Reset" />
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Controlled AlertDialog */}
        <AlertDialog open={controlledOpen()} onOpenChange={(open) => controlledOpen.set(open)}>
          <AlertDialogTrigger
            testID="alert-trigger-controlled"
            variant="neutral"
            label="Open Controlled Alert"
          />
          <AlertDialogContent
            testID="alert-content-controlled"
            backdropTestID="alert-backdrop-controlled"
          >
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Publish</AlertDialogTitle>
              <AlertDialogDescription>
                Publish release artifacts to the active channel?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel testID="alert-cancel-controlled" label="Not Now" />
              <AlertDialogAction testID="alert-action-controlled" label="Publish" />
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* AlertDialogAction with closeOnPress={false} */}
        <AlertDialog open={stayOpen()} onOpenChange={(open) => stayOpen.set(open)}>
          <AlertDialogTrigger
            testID="alert-trigger-stay"
            variant="neutral"
            label="Stay Open Action"
          />
          <AlertDialogContent
            testID="alert-content-stay"
            backdropTestID="alert-backdrop-stay"
          >
            <AlertDialogHeader>
              <AlertDialogTitle>Manual Close Action</AlertDialogTitle>
              <AlertDialogDescription>
                Primary action runs without auto-closing when closeOnPress is false.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel testID="alert-cancel-stay" label="Close" />
              <AlertDialogAction
                testID="alert-action-stay"
                label="Validate"
                closeOnPress={false}
                onPress={() => stayOpenCount.update((n) => n + 1)}
              />
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </View>

      <BaseButton
        testID="alert-palette-emerald"
        class="self-start px-3 py-1.5 border-2 border-border rounded-(--radius) bg-secondary text-foreground text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        onPress={() => {
          applyPalette("emerald");
          paletteLabel.set("emerald");
        }}
      >
        Switch Emerald
      </BaseButton>
    </View>
  );
}

applyPalette();
mount(AlertDialogFixture);
