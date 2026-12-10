import { signal } from "nsh";
import { Icon } from "nsh-icon";
import { Maximize, Minimize } from "nsh-icon-lucide";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
} from "nsh-neobrutalism";

export default function Example() {
  const isOpen = signal(false);

  return (
    <Card class="mx-auto w-full max-w-xs">
      <CardHeader>
        <CardTitle>Radius</CardTitle>
        <CardDescription>Set the corner radius of the element.</CardDescription>
      </CardHeader>
      <CardContent>
        <Collapsible open={isOpen()} onOpenChange={isOpen.set} class="flex items-start gap-2">
          <FieldGroup class="w-full gap-2">
            <Field>
              <FieldLabel>Radius top left</FieldLabel>
              <Input placeholder="0" defaultValue="0" />
            </Field>
            <Field>
              <FieldLabel>Radius top right</FieldLabel>
              <Input placeholder="0" defaultValue="0" />
            </Field>
            <CollapsibleContent class="gap-2">
              <Field>
                <FieldLabel>Radius bottom left</FieldLabel>
                <Input placeholder="0" defaultValue="0" />
              </Field>
              <Field>
                <FieldLabel>Radius bottom right</FieldLabel>
                <Input placeholder="0" defaultValue="0" />
              </Field>
            </CollapsibleContent>
          </FieldGroup>
          <CollapsibleTrigger>
            {isOpen() ? <Icon icon={Minimize} size={16} /> : <Icon icon={Maximize} size={16} />}
          </CollapsibleTrigger>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
