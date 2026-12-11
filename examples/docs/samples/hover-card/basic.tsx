import { Text } from "nsh";
import { Link } from "nsh/base";
import { HoverCard, HoverCardContent } from "nsh-neobrutalism";

export default function Example() {
  return (
    <HoverCard
      openDelay={10}
      closeDelay={100}
      trigger={
        <Link href="#" class="focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <Text class="text-base font-bold underline underline-offset-4">Hover Here</Text>
        </Link>
      }
    >
      <HoverCardContent class="w-full gap-0.5">
        <Text class="text-base font-bold">@nextjs</Text>
        <Text class="text-base">The React Framework – created and maintained by @vercel.</Text>
        <Text class="mt-1 text-xs">Joined December 2021</Text>
      </HoverCardContent>
    </HoverCard>
  );
}
