import { signal, Text, View, type InputRef } from "nsh";
import { Link } from "nsh/base";
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  ToggleGroup,
  ToggleGroupItem,
} from "nsh-neobrutalism";

export default function Example() {
  const spacing = signal("16");
  const padding = () => Number(spacing());
  let email: InputRef | undefined;
  let password: InputRef | undefined;

  return (
    <View class="w-full max-w-sm gap-4">
      <ToggleGroup
        type="single"
        size="sm"
        value={spacing()}
        onValueChange={(next) => {
          if (next) spacing.set(next);
        }}
      >
        {["16", "20", "24", "32"].map((value) => (
          <ToggleGroupItem value={value}>{`${value}px`}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Card style={{ gap: padding(), paddingVertical: padding() }}>
        <CardHeader style={{ paddingHorizontal: padding() }}>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>Enter your email below to login to your account</CardDescription>
          <CardAction>
            <Link href="#" openWith="app" class="group">
              <Text class="text-sm underline-offset-4 group-hover:underline">Sign Up</Text>
            </Link>
          </CardAction>
        </CardHeader>
        <CardContent style={{ paddingHorizontal: padding() }} class="gap-6">
          <View class="gap-2">
            <Label targetRef={() => email}>Email</Label>
            <Input
              ref={(node) => { email = node; }}
              accessibilityLabel="Email"
              keyboardType="email-address"
              placeholder="m@example.com"
            />
          </View>
          <View class="gap-2">
            <View class="flex-row items-center justify-between gap-2">
              <Label targetRef={() => password}>Password</Label>
              <Link href="#" openWith="app" class="group min-w-0 shrink">
                <Text class="text-right text-sm underline-offset-4 group-hover:underline">Forgot your password?</Text>
              </Link>
            </View>
            <Input ref={(node) => { password = node; }} accessibilityLabel="Password" masked />
          </View>
        </CardContent>
        <CardFooter class="flex-col gap-2" style={{ paddingHorizontal: padding() }}>
          <Button class="w-full">Login</Button>
          <Button variant="neutral" class="w-full">Login with Google</Button>
        </CardFooter>
      </Card>
    </View>
  );
}
