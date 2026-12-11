import { Text, View } from "nsh";
import { Button, HoverCard, HoverCardContent } from "nsh-neobrutalism";

const HOVER_CARD_SIDES = ["left", "top", "bottom", "right"] as const;

export default function Example() {
  return (
    <View class="flex-row flex flex-wrap justify-center gap-2">
      {HOVER_CARD_SIDES.map((side) => (
        <HoverCard
          placement={side}
          openDelay={100}
          closeDelay={100}
          trigger={
            <Button variant="noShadow" class="bg-secondary text-foreground">
              {side[0].toUpperCase() + side.slice(1)}
            </Button>
          }
        >
          <HoverCardContent>
            <View class="flex flex-col gap-1">
              <Text class="text-base font-bold">Hover Card</Text>
              <Text class="text-base">{`This hover card appears on the ${side} side of the trigger.`}</Text>
            </View>
          </HoverCardContent>
        </HoverCard>
      ))}
    </View>
  );
}
