import { Image, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Card class="relative mx-auto w-full max-w-sm overflow-hidden pt-0">
      <View class="absolute inset-0 z-30 aspect-video bg-black/35" />
      <Image
        style={{ width: "100%", height: 140 }}
        src="https://avatar.vercel.sh/shadcn1"
        accessibilityLabel="Event cover"
        class="relative z-20 aspect-video w-full object-cover brightness-60 grayscale"
      />
      <CardHeader>
        <CardAction>
          <Badge variant="neutral">Featured</Badge>
        </CardAction>
        <CardTitle>Design systems meetup</CardTitle>
        <CardDescription>
          A practical talk on component APIs, accessibility, and shipping faster.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button class="w-full">View Event</Button>
      </CardFooter>
    </Card>
  );
}
