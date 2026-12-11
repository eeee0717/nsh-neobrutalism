import { cleanup, signal } from "nsh";
import { Progress } from "nsh-neobrutalism";

export default function Example() {
  const progress = signal(13);
  const timer = setTimeout(() => progress.set(66), 500);
  cleanup(() => clearTimeout(timer));
  return <Progress value={progress()} class="w-[60%]" accessibilityLabel="Progress" />;
}
