import { View, signal } from "nsh";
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
  ToggleGroup,
  ToggleGroupItem,
} from "nsh-neobrutalism";

export default function Example() {
  const spacing = signal("16");
  return (
    <View class="w-full max-w-sm gap-4">
      <ToggleGroup
        type="single"
        value={spacing()}
        onValueChange={(next) => {
          if (next) spacing.set(next);
        }}
      >
        {["16", "20", "24", "32"].map((value) => (
          <ToggleGroupItem value={value}>{`${value}px`}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Card>
        <CardHeader style={{ padding: Number(spacing()) }}>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>Enter your email below to login to your account</CardDescription>
        </CardHeader>
        <CardContent style={{ padding: Number(spacing()) }} class="gap-2">
          <Label>Email</Label>
          <Input keyboardType="email-address" placeholder="name@example.com" />
          <Label>Password</Label>
          <Input masked />
        </CardContent>
        <CardFooter style={{ padding: Number(spacing()) }}>
          <Button label="Login" />
        </CardFooter>
      </Card>
    </View>
  );
}
