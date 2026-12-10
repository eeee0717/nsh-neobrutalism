import { Icon } from "nsh-icon";
import { ShieldAlert } from "nsh-icon-lucide";
import { Alert, AlertTitle } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Alert icon={<Icon icon={ShieldAlert} size={16} />}>
      <AlertTitle>
        This is a very long alert title that demonstrates how the component handles extended text
        content and potentially wraps across multiple lines
      </AlertTitle>
    </Alert>
  );
}
