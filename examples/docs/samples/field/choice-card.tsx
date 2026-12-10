import { View } from "nsh";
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
  return (
    <FieldSet class="w-full max-w-sm">
      <FieldLegend variant="label">Subscription plan</FieldLegend>
      <RadioGroup defaultValue="pro">
        {plans.map((plan) => (
          <View>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>{plan.title}</FieldTitle>
                <FieldDescription>{plan.description}</FieldDescription>
              </FieldContent>
              <RadioGroupItem value={plan.id} />
            </Field>
          </View>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
