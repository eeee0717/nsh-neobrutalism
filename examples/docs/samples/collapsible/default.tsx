import { Text, View, signal } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronsUpDown } from "nsh-icon-lucide";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "nsh-neobrutalism";

export default function Example() {
  const isOpen = signal(false);

  return (
    <Collapsible open={isOpen()} onOpenChange={isOpen.set} class="w-full max-w-[350px] gap-0">
      <View class="flex-row rounded-(--radius) flex items-center justify-between gap-4 border-2 border-border text-foreground bg-background px-4 py-2">
        <Text class="text-sm font-bold">@peduarte starred 3 repositories</Text>
        <CollapsibleTrigger
          accessibilityLabel="Toggle"
          class="size-9 shrink-0 bg-secondary p-0 text-foreground shadow-none hover:translate-x-0 hover:translate-y-0 active:translate-x-0 active:translate-y-0"
        >
          <Icon icon={ChevronsUpDown} size={16} />
        </CollapsibleTrigger>
      </View>
      <View class="mt-2 rounded-(--radius) border-2 border-border bg-background px-4 py-3 text-foreground">
        <Text class="font-mono text-sm">@radix-ui/primitives</Text>
      </View>
      <CollapsibleContent class="mt-2 gap-2 text-foreground">
        <View class="rounded-(--radius) border-2 border-border bg-background px-4 py-3 font-mono text-sm">
          <Text class="font-mono text-sm">@radix-ui/colors</Text>
        </View>
        <View class="rounded-(--radius) border-2 border-border bg-background px-4 py-3 font-mono text-sm">
          <Text class="font-mono text-sm">@stitches/react</Text>
        </View>
      </CollapsibleContent>
    </Collapsible>
  );
}
