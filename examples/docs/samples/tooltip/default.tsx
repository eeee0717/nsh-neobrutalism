import { Button, TooltipTrigger } from "nsh-neobrutalism";

export default function Example() {
  return (
    <TooltipTrigger content="Add to library">
      <Button variant="noShadow" label="Hover" />
    </TooltipTrigger>
  );
}
