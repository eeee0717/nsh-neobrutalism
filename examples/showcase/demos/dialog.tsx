import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { CircleX } from "nsh-icon-lucide";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Dialog` covering uncontrolled, controlled, and close-button customization. */
export function DialogDemo() {
  const displayName = signal("Ada Lovelace");
  const draftName = signal("Ada Lovelace");
  const controlledOpen = signal(false);
  const lastEvent = signal("None");

  return (
    <View testID="demo-dialog" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Modal Dialog</CardTitle>
          <CardDescription>
            Explicitly centered over a bg-black/80 backdrop with Tab focus trapping, Escape &amp;
            backdrop dismissal, and a default top-right X close button.
          </CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <Text class="text-sm font-medium text-foreground">
            {`Saved profile name: ${displayName()}`}
          </Text>

          <View class="flex-row flex-wrap gap-3">
            <Dialog
              onOpenChange={(open) => {
                if (open) {
                  draftName.set(displayName());
                }
                lastEvent.set(open ? "Opened Edit Profile" : "Closed Edit Profile");
              }}
            >
              <DialogTrigger testID="demo-dialog-open-profile" label="Edit Profile" />
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Profile</DialogTitle>
                  <DialogDescription>
                    Make changes to your workspace profile. Press Save when finished.
                  </DialogDescription>
                </DialogHeader>

                <View class="gap-2">
                  <Label>Display Name</Label>
                  <Input
                    accessibilityLabel="Display Name"
                    value={draftName()}
                    onChange={(e) => draftName.set(e.value)}
                    placeholder="Enter display name"
                  />
                </View>

                <DialogFooter>
                  <DialogClose label="Cancel" />
                  <DialogClose
                    variant="default"
                    label="Save Changes"
                    onPress={() => displayName.set(draftName())}
                  />
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={controlledOpen()} onOpenChange={(open) => controlledOpen.set(open)}>
              <DialogTrigger
                testID="demo-dialog-open-controlled"
                variant="neutral"
                label="Controlled Dialog"
              />
              <DialogContent
                closeIcon={<Icon icon={CircleX} size={16} />}
                closeButtonAccessibilityLabel="Dismiss controlled dialog"
              >
                <DialogHeader>
                  <DialogTitle>Controlled Open State</DialogTitle>
                  <DialogDescription>
                    Driven externally via a signal with a custom closeIcon override.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    label="Close Programmatically"
                    size="sm"
                    onPress={() => controlledOpen.set(false)}
                  />
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger
                testID="demo-dialog-open-no-close"
                variant="neutral"
                label="Without Close Button"
              />
              <DialogContent showCloseButton={false}>
                <DialogHeader>
                  <DialogTitle>Explicit Footer Dismissal</DialogTitle>
                  <DialogDescription>
                    Top-right X button hidden via showCloseButton=false; Escape and backdrop press
                    still dismiss.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose variant="default" label="Got It" />
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </View>

          <Text class="text-xs font-medium text-foreground">{`Last event: ${lastEvent()}`}</Text>
        </CardContent>
      </Card>
    </View>
  );
}
