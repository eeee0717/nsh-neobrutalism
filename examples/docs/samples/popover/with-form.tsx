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
    <Popover align="start" popupClass="w-64" trigger={<Button variant="noShadow">Open Popover</Button>}>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>Set the dimensions for the layer.</PopoverDescription>
        </PopoverHeader>
        <FieldGroup class="gap-4">
          <Field orientation="horizontal">
            <FieldLabel class="w-[67px] shrink-0">Width</FieldLabel>
            <Input accessibilityLabel="Width" defaultValue="100%" class="min-w-0 w-auto flex-1" />
          </Field>
          <Field orientation="horizontal">
            <FieldLabel class="w-[67px] shrink-0">Height</FieldLabel>
            <Input accessibilityLabel="Height" defaultValue="25px" class="min-w-0 w-auto flex-1" />
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
