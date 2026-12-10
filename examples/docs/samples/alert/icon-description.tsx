import { Icon } from "nsh-icon";
import { BookmarkCheck } from "nsh-icon-lucide";
import { Alert, AlertDescription } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Alert icon={<Icon icon={BookmarkCheck} size={16} />}>
      <AlertDescription>This one has an icon and a description only. No title.</AlertDescription>
    </Alert>
  );
}
