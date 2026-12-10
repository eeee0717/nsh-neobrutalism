import { Text, signal } from "nsh";
import {
  Field,
  FieldDescription,
  FieldLabel,
  ToggleGroup,
  ToggleGroupItem,
} from "nsh-neobrutalism";

export default function Example() {
  const fontWeight = signal("normal");

  return (
    <Field class="max-w-xs">
      <FieldLabel>Font Weight</FieldLabel>
      <ToggleGroup
        value={fontWeight()}
        onValueChange={(value) => fontWeight.set(value)}
        variant="outline"
        spacing={2}
        size="lg"
      >
        <ToggleGroupItem
          value="light"
          accessibilityLabel="Light"
          class="flex size-16 flex-col items-center justify-center rounded-(--radius)"
        >
          <Text class="text-2xl leading-none font-light">Aa</Text>
          <Text class="text-xs text-foreground">Light</Text>
        </ToggleGroupItem>
        <ToggleGroupItem
          value="normal"
          accessibilityLabel="Normal"
          class="flex size-16 flex-col items-center justify-center rounded-(--radius)"
        >
          <Text class="text-2xl leading-none font-normal">Aa</Text>
          <Text class="text-xs text-foreground">Normal</Text>
        </ToggleGroupItem>
        <ToggleGroupItem
          value="medium"
          accessibilityLabel="Medium"
          class="flex size-16 flex-col items-center justify-center rounded-(--radius)"
        >
          <Text class="text-2xl leading-none font-medium">Aa</Text>
          <Text class="text-xs text-foreground">Medium</Text>
        </ToggleGroupItem>
        <ToggleGroupItem
          value="bold"
          accessibilityLabel="Bold"
          class="flex size-16 flex-col items-center justify-center rounded-(--radius)"
        >
          <Text class="text-2xl leading-none font-bold">Aa</Text>
          <Text class="text-xs text-foreground">Bold</Text>
        </ToggleGroupItem>
      </ToggleGroup>
      <FieldDescription>
        Use{" "}
        <Text class="rounded-(--radius) bg-secondary px-1 py-0.5 font-mono">
          font-
          {fontWeight()}
        </Text>{" "}
        to set the font weight.
      </FieldDescription>
    </Field>
  );
}
