import { Icon } from "nsh-icon";
import { CheckCircle2 } from "nsh-icon-lucide";
import { Alert, AlertDescription, AlertTitle } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Alert icon={<Icon icon={CheckCircle2} size={16} />}>
      <AlertTitle>Success! Your changes have been saved</AlertTitle>
      <AlertDescription>This is an alert with icon, title and description.</AlertDescription>
    </Alert>
  );
}
