import { Icon } from "nsh-icon";
import { CheckCircle2 } from "nsh-icon-lucide";
import { Alert, AlertTitle, Button } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Alert class="sm:min-w-[500px]" icon={<Icon icon={CheckCircle2} size={16} />}>
      <AlertTitle>The selected emails have been marked as spam.</AlertTitle>
      <Button
        size="sm"
        variant="noShadow"
        class="absolute top-2.5 right-3 h-6 bg-secondary text-foreground"
      >
        Undo
      </Button>
    </Alert>
  );
}
