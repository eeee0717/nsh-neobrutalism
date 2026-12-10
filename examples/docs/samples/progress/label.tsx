import { Progress, ProgressLabel, ProgressValue } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Progress value={56} class="w-full max-w-sm">
      <ProgressLabel>Upload progress</ProgressLabel>
      <ProgressValue />
    </Progress>
  );
}
