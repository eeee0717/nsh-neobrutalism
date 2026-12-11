import { signal, View } from "nsh";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLegend,
  FieldSet,
  FieldTitle,
  RadioGroup,
  RadioGroupItem,
} from "nsh-neobrutalism";

const plans = [
  {
    id: "free",
    title: "Free",
    description: "For hobby projects and experiments.",
  },
  {
    id: "pro",
    title: "Pro",
    description: "For professionals and small teams.",
  },
  {
    id: "team",
    title: "Team",
    description: "For growing organizations.",
  },
];

export default function Example() {
  const selected = signal("pro");
  return (
    <FieldSet class="w-full max-w-sm gap-1.5">
      <FieldLegend variant="label">Subscription plan</FieldLegend>
      <RadioGroup value={selected()} onValueChange={selected.set} class="gap-2" accessibilityLabel="Subscription plan">
        {plans.map((plan) => (
          <View
            focusable={false}
            onPress={() => selected.set(plan.id)}
            class={`rounded-(--radius) border-2 border-border p-2.5 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ${
              selected() === plan.id ? "bg-primary" : "bg-secondary"
            }`}
          >
            <Field orientation="horizontal" class="items-start">
              <FieldContent>
                <FieldTitle>{plan.title}</FieldTitle>
                <FieldDescription>{plan.description}</FieldDescription>
              </FieldContent>
              <RadioGroupItem
                value={plan.id}
                accessibilityLabel={plan.title}
                class="mt-px"
              />
            </Field>
          </View>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
