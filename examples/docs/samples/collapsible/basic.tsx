import { Text, View } from "nsh";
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
  return (
    <Card class="mx-auto w-full max-w-sm">
      <CardContent>
        <Collapsible>
          <CollapsibleTrigger>
            Product details
            <Icon icon={ChevronDown} size={16} />
          </CollapsibleTrigger>
          <CollapsibleContent class="mt-2 flex flex-col items-start gap-2 rounded-(--radius) border-2 border-border bg-secondary p-4 text-sm">
            <View>
              <Text>This panel can be expanded or collapsed to reveal additional content.</Text>
            </View>
            <Button size="sm">Learn More</Button>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
