import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Popover
      align="start"
      trigger={
        <Button variant="noShadow" class="w-fit">
          Open Popover
        </Button>
      }
    >
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>Set the dimensions for the layer.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}
