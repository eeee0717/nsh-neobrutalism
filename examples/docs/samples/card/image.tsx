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
      <View class="relative aspect-video w-full">
        <Image
          src="https://avatar.vercel.sh/shadcn1"
          accessibilityLabel="Event cover"
          class="h-full w-full object-cover brightness-60 grayscale"
        />
        <View class="absolute inset-0 bg-black/35" style={{ pointerEvents: "none" }} />
      </View>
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
