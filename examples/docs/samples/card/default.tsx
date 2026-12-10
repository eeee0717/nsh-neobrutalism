import { Text, View } from "nsh";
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
  return (
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Login to your account</CardTitle>
        <CardDescription>Enter your email below to login to your account</CardDescription>
      </CardHeader>
      <CardContent>
        <View>
          <View class="flex flex-col gap-6">
            <View class="gap-2">
              <Label>Email</Label>
              <Input keyboardType="email-address" placeholder="m@example.com" />
            </View>
            <View class="gap-2">
              <View class="flex-row flex items-center">
                <Label>Password</Label>
                <Text class="ml-auto inline-block text-sm underline-offset-4 hover:underline">
                  Forgot your password?
                </Text>
              </View>
              <Input masked />
            </View>
          </View>
        </View>
      </CardContent>
      <CardFooter class="flex-col gap-2">
        <Button class="w-full">Login</Button>
        <Button variant="neutral" class="w-full">
          Login with Google
        </Button>
        <View class="mt-4 text-center text-sm">
          <Text>Don&apos;t have an account?</Text>
          <Text class="underline underline-offset-4">Sign up</Text>
        </View>
      </CardFooter>
    </Card>
  );
}
