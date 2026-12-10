import {
  Button,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Popover align="start" trigger={<Button variant="noShadow">Open Popover</Button>}>
      <PopoverContent class="w-64">
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>Set the dimensions for the layer.</PopoverDescription>
        </PopoverHeader>
        <FieldGroup class="gap-4">
          <Field orientation="horizontal">
            <FieldLabel class="w-1/2">Width</FieldLabel>
            <Input defaultValue="100%" />
          </Field>
          <Field orientation="horizontal">
            <FieldLabel class="w-1/2">Height</FieldLabel>
            <Input defaultValue="25px" />
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
