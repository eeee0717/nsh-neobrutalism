import { reduceMotion, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { ChevronDown } from "nsh-icon-lucide";
import {
  Button,
  Card,
  CardContent,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "nsh-neobrutalism";

export default function Example() {
  const open = signal(false);
  return (
    <Card class="mx-auto w-full max-w-sm">
      <CardContent>
        <Collapsible open={open()} onOpenChange={open.set} class="gap-0">
          <CollapsibleTrigger class="h-10 w-full justify-between bg-secondary px-4 font-medium text-foreground shadow-none hover:translate-x-0 hover:translate-y-0 active:translate-x-0 active:translate-y-0">
            Product details
            <View style={{
              transform: [{ rotate: open() ? "180deg" : "0deg" }],
              transitionProperty: "transform",
              transitionDuration: reduceMotion() ? 0 : 150,
            }}>
              <Icon icon={ChevronDown} size={16} />
            </View>
          </CollapsibleTrigger>
          <CollapsibleContent class="mt-2 flex flex-col items-start gap-2 rounded-(--radius) border-2 border-border bg-secondary p-4 text-sm">
            <View>
              <Text class="text-sm">This panel can be expanded or collapsed to reveal additional content.</Text>
            </View>
            <Button size="sm">Learn More</Button>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
