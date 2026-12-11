import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ShieldAlert, Trash2 } from "nsh-icon-lucide";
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `AlertDialog` covering default/sm widths, media, and blocked dismissal. */
export function AlertDialogDemo() {
  const status = signal("Awaiting decision");
  const blockedAttempts = signal(0);

  return (
    <View testID="demo-alert-dialog" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Alert Dialog Confirmations</CardTitle>
          <CardDescription>
            Neobrutalism modal confirmation built over nsh/base Dialog (role=alertdialog) blocking
            accidental Escape and backdrop dismissal by default.
          </CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <View class="gap-1">
            <Text class="text-sm font-medium text-foreground">{`Decision: ${status()}`}</Text>
            <Text class="text-xs font-medium text-foreground">
              {`Blocked Escape / backdrop attempts: ${blockedAttempts()}`}
            </Text>
          </View>

          <View class="flex-row flex-wrap gap-3">
            <AlertDialog>
              <AlertDialogTrigger testID="demo-alert-open-default" label="Delete Workspace" />
              <AlertDialogContent
                onCancel={() => blockedAttempts.update((n) => n + 1)}
              >
                <AlertDialogHeader>
                  <AlertDialogMedia>
                    <Icon icon={Trash2} size={22} />
                  </AlertDialogMedia>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. Your workspace and all saved artifacts will be
                    permanently removed.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    label="Cancel"
                    onPress={() => status.set("Cancelled workspace deletion")}
                  />
                  <AlertDialogAction
                    label="Continue"
                    onPress={() => status.set("Confirmed workspace deletion")}
                  />
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger
                testID="demo-alert-open-sm"
                variant="neutral"
                label="Compact Alert (sm)"
              />
              <AlertDialogContent
                size="sm"
                onCancel={() => blockedAttempts.update((n) => n + 1)}
              >
                <AlertDialogHeader>
                  <AlertDialogMedia>
                    <Icon icon={ShieldAlert} size={22} />
                  </AlertDialogMedia>
                  <AlertDialogTitle>Revoke API Key?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Active clients using this key will immediately fail authentication.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    label="Keep Key"
                    onPress={() => status.set("Kept API key active")}
                  />
                  <AlertDialogAction
                    label="Revoke"
                    onPress={() => status.set("Revoked API key")}
                  />
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
