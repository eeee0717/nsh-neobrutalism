import { signal, Text, View, type InputRef } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Input` covering controlled entry, submission, masked, invalid, readonly, and disabled states. */
export function InputDemo() {
  let usernameRef: InputRef | undefined;
  const username = signal("");
  const lastSubmitted = signal("(none)");
  const password = signal("");

  return (
    <View testID="demo-input" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Interactive Single-Line Input</CardTitle>
          <CardDescription>
            Controlled input with Label press-to-focus, Return submission, and focus-visible offset ring.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="gap-2 max-w-md">
            <Label targetRef={() => usernameRef}>Username</Label>
            <Input
              ref={(el) => {
                usernameRef = el;
              }}
              testID="demo-input-username"
              placeholder="Enter username and press Enter"
              value={username()}
              onChange={(e) => username.set(e.value)}
              onSubmit={(e) => lastSubmitted.set(e.text || "(empty)")}
            />
          </View>

          <Text class="text-sm font-medium text-foreground">
            {`Current value: ${username() || "(empty)"}`}
          </Text>
          <Text class="text-sm font-medium text-foreground">
            {`Last submitted: ${lastSubmitted()}`}
          </Text>
        </CardContent>

        <CardFooter>
          <Button
            label="Clear"
            size="sm"
            variant="neutral"
            onPress={() => {
              username.set("");
              lastSubmitted.set("(none)");
            }}
          />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Input States & Modes</CardTitle>
          <CardDescription>
            Masked password entry, invalid destructive border, readonly lock, and disabled dimming.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <View class="gap-4 max-w-md">
            <View class="gap-1.5">
              <Label>Password (masked)</Label>
              <Input
                placeholder="••••••••"
                masked
                value={password()}
                onChange={(e) => password.set(e.value)}
              />
            </View>

            <View class="gap-1.5">
              <Label>Invalid</Label>
              <Input defaultValue="invalid-email@" invalid />
            </View>

            <View class="gap-1.5">
              <Label>Readonly</Label>
              <Input defaultValue="NSH-KEY-2026" readonly />
            </View>

            <View class="gap-1.5">
              <Label disabled>Disabled</Label>
              <Input defaultValue="Disabled input" disabled />
            </View>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
