import { View, type InputRef } from "nsh";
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
  let name: InputRef | undefined;
  let email: InputRef | undefined;
  let message: InputRef | undefined;

  return (
    <View class="w-full max-w-md">
      <FieldSet>
        <View class="gap-0.5">
          <FieldLegend>Contact us</FieldLegend>
          <FieldDescription>Fill in the form and we will get back to you.</FieldDescription>
        </View>
        <FieldGroup>
          <Field>
            <FieldLabel targetRef={() => name}>Name</FieldLabel>
            <Input
              ref={(node) => { name = node; }}
              accessibilityLabel="Name"
              placeholder="John Doe"
            />
          </Field>
          <Field>
            <FieldLabel targetRef={() => email}>Email</FieldLabel>
            <Input
              ref={(node) => { email = node; }}
              accessibilityLabel="Email"
              keyboardType="email-address"
              placeholder="john@example.com"
            />
            <FieldDescription>We will never share your email with anyone.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel targetRef={() => message}>Message</FieldLabel>
            <Textarea
              ref={(node) => { message = node; }}
              accessibilityLabel="Message"
              placeholder="Your message..."
            />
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
