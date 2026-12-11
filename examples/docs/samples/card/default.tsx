import { Text, View, type InputRef } from "nsh";
import { Link } from "nsh/base";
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

export default function Example() {
  let email: InputRef | undefined;
  let password: InputRef | undefined;

  return (
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Login to your account</CardTitle>
        <CardDescription>Enter your email below to login to your account</CardDescription>
      </CardHeader>
      <CardContent>
        <View class="gap-6">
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
        </View>
      </CardContent>
      <CardFooter class="flex-col gap-2">
        <Button class="w-full">Login</Button>
        <Button variant="neutral" class="w-full">
          Login with Google
        </Button>
        <Text class="mt-4 text-center text-sm">
          Don&apos;t have an account?{" "}
          <Link href="#" openWith="app">
            <Text class="text-sm underline underline-offset-4">Sign up</Text>
          </Link>
        </Text>
      </CardFooter>
    </Card>
  );
}
