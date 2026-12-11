import { signal, View } from "nsh";
import { Icon } from "nsh-icon";
import { Maximize, Minimize } from "nsh-icon-lucide";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Input,
} from "nsh-neobrutalism";

export default function Example() {
  const isOpen = signal(false);

  return (
    <Card class="mx-auto w-full max-w-xs">
      <CardHeader>
        <CardTitle>Radius</CardTitle>
        <CardDescription>Set the corner radius of the element.</CardDescription>
      </CardHeader>
      <CardContent>
        <Collapsible open={isOpen()} onOpenChange={isOpen.set} class="flex-row items-start gap-2">
          <View class="min-w-0 flex-1">
            <View class="flex-row gap-2">
              <Input accessibilityLabel="Radius top left" placeholder="0" defaultValue="0" class="min-w-0 w-auto flex-1" />
              <Input accessibilityLabel="Radius top right" placeholder="0" defaultValue="0" class="min-w-0 w-auto flex-1" />
            </View>
            <CollapsibleContent class="mt-2 flex-row gap-2">
              <Input accessibilityLabel="Radius bottom left" placeholder="0" defaultValue="0" class="min-w-0 w-auto flex-1" />
              <Input accessibilityLabel="Radius bottom right" placeholder="0" defaultValue="0" class="min-w-0 w-auto flex-1" />
            </CollapsibleContent>
          </View>
          <CollapsibleTrigger
            accessibilityLabel={isOpen() ? "Show fewer radius fields" : "Show all radius fields"}
            class="size-10 shrink-0 bg-secondary p-0 text-foreground shadow-none hover:translate-x-0 hover:translate-y-0 active:translate-x-0 active:translate-y-0"
          >
            {isOpen() ? <Icon icon={Minimize} size={16} /> : <Icon icon={Maximize} size={16} />}
          </CollapsibleTrigger>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
