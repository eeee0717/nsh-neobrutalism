import { Icon } from "nsh-icon";
import { AlertCircle } from "nsh-icon-lucide";
import { Alert, AlertDescription, AlertTitle } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Alert variant="destructive" icon={<Icon icon={AlertCircle} size={16} />}>
      <AlertTitle>Something went wrong!</AlertTitle>
      <AlertDescription>Your session has expired. Please log in again.</AlertDescription>
    </Alert>
  );
}
