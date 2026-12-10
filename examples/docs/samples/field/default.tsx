import { View } from "nsh";
import {
  Button,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input,
  Textarea,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <View class="w-full max-w-md">
      <FieldSet>
        <FieldLegend>Contact us</FieldLegend>
        <FieldDescription>Fill in the form and we will get back to you.</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input placeholder="John Doe" />
          </Field>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input keyboardType="email-address" placeholder="john@example.com" />
            <FieldDescription>We will never share your email with anyone.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Message</FieldLabel>
            <Textarea placeholder="Your message..." />
          </Field>
          <Field orientation="horizontal">
            <Button>Send message</Button>
            <Button variant="neutral">Cancel</Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </View>
  );
}
