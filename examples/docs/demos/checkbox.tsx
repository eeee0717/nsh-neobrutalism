import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Heart, X } from "nsh-icon-lucide";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Checkbox` covering controlled/uncontrolled, indeterminate, disabled, invalid, and icon overrides. */
export function CheckboxDemo() {
  const agreed = signal(false);
  const items = signal([true, false, true]);

  const allChecked = () => items().every(Boolean);
  const someChecked = () => items().some(Boolean) && !allChecked();

  const toggleAll = (next: boolean) => {
    items.set([next, next, next]);
  };

  const toggleItem = (index: number, next: boolean) => {
    items.update((prev) => prev.map((v, i) => (i === index ? next : v)));
  };

  return (
    <View testID="demo-checkbox" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Checkbox States</CardTitle>
          <CardDescription>
            Uncontrolled, controlled, indeterminate tri-state, disabled, and invalid styling.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Checkbox testID="demo-cb-uncontrolled" defaultChecked={true}>
            Remember my preferences (uncontrolled)
          </Checkbox>

          <Checkbox
            testID="demo-cb-controlled"
            checked={agreed()}
            onChange={({ checked }) => agreed.set(checked)}
          >
            Accept terms and conditions (controlled)
          </Checkbox>

          <Text class="text-xs font-medium text-foreground">
            {`Terms accepted: ${agreed() ? "Yes" : "No"}`}
          </Text>

          <Checkbox testID="demo-cb-disabled" disabled defaultChecked={true}>
            Disabled checked option
          </Checkbox>

          <Checkbox testID="demo-cb-invalid" invalid defaultChecked={false}>
            Required field with invalid accent
          </Checkbox>

          <Checkbox
            testID="demo-cb-custom"
            defaultChecked={true}
            checkIcon={<Icon icon={Heart} size={12} />}
            indeterminateIcon={<Icon icon={X} size={12} />}
          >
            Custom Lucide Chrome Icon override
          </Checkbox>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Indeterminate Select-All</CardTitle>
          <CardDescription>
            Reports "mixed" to assistive technologies when partially selected.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Checkbox
            testID="demo-cb-select-all"
            checked={allChecked()}
            indeterminate={someChecked()}
            onChange={({ checked }) => toggleAll(checked)}
          >
            Select all notifications
          </Checkbox>

          <View class="pl-6 gap-2">
            <Checkbox
              checked={items()[0]}
              onChange={({ checked }) => toggleItem(0, checked)}
            >
              Product updates
            </Checkbox>
            <Checkbox
              checked={items()[1]}
              onChange={({ checked }) => toggleItem(1, checked)}
            >
              Security alerts
            </Checkbox>
            <Checkbox
              checked={items()[2]}
              onChange={({ checked }) => toggleItem(2, checked)}
            >
              Weekly digest
            </Checkbox>
          </View>
        </CardContent>
        <CardFooter>
          <Button
            label="Reset Selection"
            size="sm"
            variant="neutral"
            onPress={() => items.set([true, false, true])}
          />
        </CardFooter>
      </Card>
    </View>
  );
}
