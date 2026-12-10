import { Icon } from "nsh-icon";
import { Popcorn } from "nsh-icon-lucide";
import { Alert, AlertTitle } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Alert icon={<Icon icon={Popcorn} size={16} />}>
      <AlertTitle>Let&apos;s try one with icon and title.</AlertTitle>
    </Alert>
  );
}
