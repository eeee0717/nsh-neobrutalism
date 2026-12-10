import { Text, View, signal } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronsUpDown } from "nsh-icon-lucide";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "nsh-neobrutalism";

export default function Example() {
  const isOpen = signal(false);

  return (
    <Collapsible open={isOpen()} onOpenChange={isOpen.set} class="w-[350px] gap-2">
      <View class="flex-row rounded-(--radius) flex items-center justify-between gap-4 border-2 border-border text-foreground bg-background px-4 py-2">
        <Text class="text-sm font-bold">@peduarte starred 3 repositories</Text>
        <CollapsibleTrigger>
          <Icon icon={ChevronsUpDown} size={16} />
          <Text>Toggle</Text>
        </CollapsibleTrigger>
      </View>
      <View class="rounded-(--radius) border-2 border-border bg-background px-4 py-3 font-mono font-medium text-foreground text-sm">
        <Text>@radix-ui/primitives</Text>
      </View>
      <CollapsibleContent class="gap-2 text-foreground font-medium">
        <View class="rounded-(--radius) border-2 border-border bg-background px-4 py-3 font-mono text-sm">
          <Text>@radix-ui/colors</Text>
        </View>
        <View class="rounded-(--radius) border-2 border-border bg-background px-4 py-3 font-mono text-sm">
          <Text>@stitches/react</Text>
        </View>
      </CollapsibleContent>
    </Collapsible>
  );
}
