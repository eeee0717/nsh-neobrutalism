import { Icon } from "nsh-icon";
import { Gift } from "nsh-icon-lucide";
import { Alert, AlertDescription } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Alert icon={<Icon icon={Gift} size={16} />}>
      <AlertDescription>
        This is a very long alert description that demonstrates how the component handles extended
        text content and potentially wraps across multiple lines
      </AlertDescription>
    </Alert>
  );
}
