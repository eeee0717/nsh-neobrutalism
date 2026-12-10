import { Text, View } from "nsh";
import { Button, HoverCard, HoverCardContent } from "nsh-neobrutalism";

const HOVER_CARD_SIDES = ["left", "top", "bottom", "right"] as const;

export default function Example() {
  return (
    <View class="flex-row flex flex-wrap justify-center gap-2">
      {HOVER_CARD_SIDES.map((side) => (
        <HoverCard
          placement={side}
          trigger={
            <Button variant="noShadow" class="bg-secondary text-foreground capitalize">
              {side}
            </Button>
          }
        >
          <HoverCardContent>
            <View class="flex flex-col gap-1">
              <Text class="font-bold">Hover Card</Text>
              <Text>
                This hover card appears on the
                {side}
                side of the trigger.
              </Text>
            </View>
          </HoverCardContent>
        </HoverCard>
      ))}
    </View>
  );
}
