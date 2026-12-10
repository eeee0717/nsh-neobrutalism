import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronsUpDown } from "nsh-icon-lucide";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Collapsible` covering uncontrolled header toggles, controlled reveal springs, arbitrary layout order, and disabled state. */
export function CollapsibleDemo() {
  const detailsOpen = signal(true);

  return (
    <View testID="demo-collapsible" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Uncontrolled Collapsible</CardTitle>
          <CardDescription>
            Context-backed disclosure with auto-wired role="button", expanded state, and state retention across toggles.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Collapsible class="w-full max-w-md">
            <View class="flex flex-row items-center justify-between gap-3 rounded-(--radius) border-2 border-border bg-primary px-4 py-2.5 text-primary-foreground shadow-[4px_4px_0_0_var(--border)]">
              <Text class="text-sm font-bold text-primary-foreground">
                @nsh starred 3 packages
              </Text>
              <CollapsibleTrigger
                testID="demo-collapsible-uncontrolled-trigger"
                accessibilityLabel="Toggle starred packages"
                class="size-8 p-0 bg-secondary text-foreground shadow-none hover:translate-x-0 hover:translate-y-0 active:translate-x-0 active:translate-y-0"
              >
                <Icon icon={ChevronsUpDown} size={16} />
              </CollapsibleTrigger>
            </View>
            <View class="rounded-(--radius) border-2 border-border bg-secondary px-4 py-2.5">
              <Text class="text-sm font-medium text-foreground">nsh-neobrutalism</Text>
            </View>
            <CollapsibleContent class="gap-2">
              <View class="rounded-(--radius) border-2 border-border bg-secondary px-4 py-2.5">
                <Text class="text-sm font-medium text-foreground">nsh-icon</Text>
              </View>
              <View class="rounded-(--radius) border-2 border-border bg-secondary px-4 py-2.5">
                <Text class="text-sm font-medium text-foreground">nsh-icon-lucide</Text>
              </View>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex-row items-start justify-between">
          <View class="gap-1.5 flex-1">
            <CardTitle>Controlled State & Native Reveal</CardTitle>
            <CardDescription>
              Compose CollapsibleTrigger and CollapsibleContent in any layout order with synchronized external controls.
            </CardDescription>
          </View>
          <Button
            testID="demo-collapsible-external-toggle"
            label={detailsOpen() ? "Close Externally" : "Open Externally"}
            size="xs"
            variant="neutral"
            onPress={() => detailsOpen.update((v) => !v)}
          />
        </CardHeader>
        <CardContent>
          <Text testID="demo-collapsible-state" class="text-xs font-bold text-foreground">
            {`Controlled state: ${detailsOpen() ? "expanded" : "collapsed"}`}
          </Text>
          <Collapsible
            open={detailsOpen()}
            reveal
            onOpenChange={(next) => detailsOpen.set(next)}
            class="w-full max-w-md"
          >
            <CollapsibleContent class="rounded-(--radius) border-2 border-border bg-secondary p-4 shadow-[4px_4px_0_0_var(--border)]">
              <Text class="text-sm font-bold text-foreground">Release Notes Preview</Text>
              <Text class="text-sm text-foreground">
                CollapsibleContent mounts nsh/base Collapsible internally, preserving child state and running native reveal springs.
              </Text>
            </CollapsibleContent>
            <CollapsibleTrigger testID="demo-collapsible-controlled-trigger">
              {detailsOpen() ? "Hide Release Notes" : "Show Release Notes"}
            </CollapsibleTrigger>
          </Collapsible>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Disabled State</CardTitle>
          <CardDescription>
            Disabling Collapsible dims CollapsibleTrigger and prevents toggling by pointer or keyboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Collapsible disabled defaultOpen={false} class="w-full max-w-md">
            <CollapsibleTrigger>Disabled Disclosure</CollapsibleTrigger>
            <CollapsibleContent class="rounded-(--radius) border-2 border-border bg-secondary p-4">
              Unavailable content.
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
    </View>
  );
}
