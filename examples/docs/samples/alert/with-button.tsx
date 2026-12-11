import { View } from "nsh";
import { Icon } from "nsh-icon";
import { CheckCircle2 } from "nsh-icon-lucide";
import { Alert, AlertTitle, Button } from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="relative w-full">
      <Alert class="sm:min-w-[500px]" icon={<Icon icon={CheckCircle2} size={16} />}>
        <AlertTitle class="mr-16">The selected emails have been marked as spam.</AlertTitle>
      </Alert>
      <Button
        size="sm"
        variant="noShadow"
        class="absolute top-3 right-3.5 h-6 bg-secondary text-foreground"
      >
        Undo
      </Button>
    </View>
  );
}
