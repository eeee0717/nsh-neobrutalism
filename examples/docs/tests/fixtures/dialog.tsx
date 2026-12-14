import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon } from "nsh-icon";
import { Trash2 } from "nsh-icon-lucide";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "nsh-neobrutalism/dialog";
import { applyPalette } from "nsh-neobrutalism/theme";

function DialogFixture() {
  const uncontrolledState = signal("closed");
  const saveCount = signal(0);
  const cancelCount = signal(0);
  const controlledOpen = signal(false);
  const customOpen = signal(false);
  const noCloseOpen = signal(false);
  const lockedOpen = signal(false);
  const lockedCancelCount = signal(0);
  const paletteLabel = signal("green");

  return (
    <View class="flex-1 bg-secondary p-6 gap-4">
      <View class="flex flex-row flex-wrap gap-x-4 gap-y-1">
        <Text testID="uncontrolled-log" class="text-xs font-bold text-foreground">
          {`Uncontrolled: ${uncontrolledState()}`}
        </Text>
        <Text testID="save-log" class="text-xs font-bold text-foreground">
          {`SaveCount: ${saveCount()}`}
        </Text>
        <Text testID="cancel-log" class="text-xs font-bold text-foreground">
          {`CancelCount: ${cancelCount()}`}
        </Text>
        <Text testID="controlled-log" class="text-xs font-bold text-foreground">
          {`Controlled: ${controlledOpen() ? "open" : "closed"}`}
        </Text>
        <Text testID="locked-cancel-log" class="text-xs font-bold text-foreground">
          {`LockedCancel: ${lockedCancelCount()}`}
        </Text>
        <Text testID="palette-log" class="text-xs font-bold text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>
      </View>

      <View class="flex flex-row flex-wrap gap-3">
        {/* Uncontrolled Dialog with default fade animation and top-right X close button */}
        <Dialog onOpenChange={(open) => uncontrolledState.set(open ? "open" : "closed")}>
          <DialogTrigger testID="dialog-trigger-uncontrolled" label="Open Profile Dialog" />
          <DialogContent
            testID="dialog-content-uncontrolled"
            backdropTestID="dialog-backdrop-uncontrolled"
            closeButtonTestID="dialog-x-close"
            onCancel={() => cancelCount.update((n) => n + 1)}
          >
            <DialogHeader testID="dialog-header-uncontrolled">
              <DialogTitle>Edit Profile</DialogTitle>
              <DialogDescription>
                Update your public display name and save changes.
              </DialogDescription>
            </DialogHeader>
            <View class="gap-2">
              <Text class="text-sm text-foreground">Profile details form area.</Text>
            </View>
            <DialogFooter testID="dialog-footer-uncontrolled">
              <DialogClose testID="dialog-close-cancel" label="Cancel" />
              <BaseButton
                testID="dialog-primary-action"
                class="h-10 px-4 py-2 rounded-(--radius) border-2 border-border bg-primary text-primary-foreground text-sm font-medium shadow-[4px_4px_0_0_var(--border)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onPress={() => saveCount.update((n) => n + 1)}
              >
                <Text>Save Changes</Text>
              </BaseButton>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Controlled Dialog */}
        <Dialog open={controlledOpen()} onOpenChange={(open) => controlledOpen.set(open)}>
          <DialogTrigger
            testID="dialog-trigger-controlled"
            variant="neutral"
            label="Open Controlled"
          />
          <DialogContent
            testID="dialog-content-controlled"
            backdropTestID="dialog-backdrop-controlled"
          >
            <DialogHeader>
              <DialogTitle>Controlled Modal</DialogTitle>
              <DialogDescription>State owned externally via signal.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose testID="dialog-controlled-close" label="Done" />
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Custom closeIcon override */}
        <Dialog open={customOpen()} onOpenChange={(open) => customOpen.set(open)}>
          <DialogTrigger
            testID="dialog-trigger-custom-icon"
            variant="neutral"
            label="Custom Close Icon"
          />
          <DialogContent
            testID="dialog-content-custom-icon"
            backdropTestID="dialog-backdrop-custom-icon"
            closeIcon={<Icon icon={Trash2} size={16} />}
            closeButtonAccessibilityLabel="Dismiss modal"
            closeButtonTestID="dialog-custom-close-btn"
          >
            <DialogHeader>
              <DialogTitle>Custom Icon Dialog</DialogTitle>
              <DialogDescription>Uses a custom closeIcon JSX override.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>

        {/* showCloseButton={false} */}
        <Dialog open={noCloseOpen()} onOpenChange={(open) => noCloseOpen.set(open)}>
          <DialogTrigger
            testID="dialog-trigger-no-close"
            variant="neutral"
            label="No Close Button"
          />
          <DialogContent
            testID="dialog-content-no-close"
            backdropTestID="dialog-backdrop-no-close"
            showCloseButton={false}
          >
            <DialogHeader>
              <DialogTitle>No Top Close</DialogTitle>
              <DialogDescription>Dismiss via explicit footer action or Escape.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose testID="dialog-no-close-dismiss" label="Understood" />
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Configurable closeOnEscape={false} & closeOnBackdropPress={false} */}
        <Dialog open={lockedOpen()} onOpenChange={(open) => lockedOpen.set(open)}>
          <DialogTrigger
            testID="dialog-trigger-locked"
            variant="neutral"
            label="Open Locked"
          />
          <DialogContent
            testID="dialog-content-locked"
            backdropTestID="dialog-backdrop-locked"
            closeOnEscape={false}
            closeOnBackdropPress={false}
            onCancel={() => lockedCancelCount.update((n) => n + 1)}
          >
            <DialogHeader>
              <DialogTitle>Locked Dialog</DialogTitle>
              <DialogDescription>Escape and backdrop presses do not dismiss.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose testID="dialog-locked-close" label="Close Locked" />
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </View>

      <BaseButton
        testID="dialog-palette-emerald"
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
mount(DialogFixture);
