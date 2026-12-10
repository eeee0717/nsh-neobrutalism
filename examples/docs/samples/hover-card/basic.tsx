import { Text, View } from "nsh";
import { Button, HoverCard, HoverCardContent } from "nsh-neobrutalism";

export default function Example() {
  return (
    <HoverCard trigger={<Button variant="neutral">Hover Here</Button>}>
      <HoverCardContent class="flex w-64 flex-col gap-0.5">
        <View class="font-bold">
          <Text>@nextjs</Text>
        </View>
        <View>
          <Text>The React Framework – created and maintained by @vercel.</Text>
        </View>
        <View class="mt-1 text-xs text-foreground">
          <Text>Joined December 2021</Text>
        </View>
      </HoverCardContent>
    </HoverCard>
  );
}
