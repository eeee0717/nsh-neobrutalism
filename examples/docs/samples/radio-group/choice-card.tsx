import { signal, View } from "nsh";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
  RadioGroup,
  RadioGroupItem,
} from "nsh-neobrutalism";

const plans = [
  { id: "plus", title: "Plus", description: "For individuals and small teams." },
  { id: "pro", title: "Pro", description: "For growing businesses." },
  { id: "enterprise", title: "Enterprise", description: "For large teams and enterprises." },
];

export default function Example() {
  const selected = signal("plus");
  return (
    <RadioGroup value={selected()} onValueChange={selected.set} class="w-full max-w-[260px]" accessibilityLabel="Plan">
      {plans.map(plan => (
        <View
          focusable={false}
          onPress={() => selected.set(plan.id)}
          class={`rounded-(--radius) border-2 border-border p-2.5 ${selected() === plan.id ? "bg-primary" : "bg-secondary"}`}
        >
          <Field orientation="horizontal" class="items-start">
            <FieldContent>
              <FieldTitle>{plan.title}</FieldTitle>
              <FieldDescription>{plan.description}</FieldDescription>
            </FieldContent>
            <RadioGroupItem value={plan.id} accessibilityLabel={plan.title} class="mt-px" />
          </Field>
        </View>
      ))}
    </RadioGroup>
  );
}
