import { signal, View } from "nsh";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldTitle,
  Switch,
} from "nsh-neobrutalism";

const settings = [
  { title: "Share across devices", description: "Focus is shared across devices, and turns off when you leave the app." },
  { title: "Enable notifications", description: "Receive notifications when focus mode is enabled or disabled." },
];

export default function Example() {
  const enabled = signal([false, true]);
  const toggle = (index: number) => enabled.update(values => values.map((value, position) => index === position ? !value : value));
  return (
    <FieldGroup class="w-full max-w-sm">
      {settings.map((setting, index) => (
        <View
          focusable={false}
          onPress={() => toggle(index)}
          class={`rounded-(--radius) border-2 border-border p-2.5 ${enabled()[index] ? "bg-primary" : "bg-secondary"}`}
        >
          <Field orientation="horizontal" class="items-start">
            <FieldContent>
              <FieldTitle>{setting.title}</FieldTitle>
              <FieldDescription>{setting.description}</FieldDescription>
            </FieldContent>
            <Switch accessibilityLabel={setting.title} checked={enabled()[index]} onChange={() => toggle(index)} />
          </Field>
        </View>
      ))}
    </FieldGroup>
  );
}
