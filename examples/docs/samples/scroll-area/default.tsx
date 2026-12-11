import { Text } from "nsh";
import { ScrollArea } from "nsh-neobrutalism";

export default function Example() {
  return (
    <ScrollArea class="rounded-(--radius) h-[200px] w-full max-w-[350px] text-foreground border-2 border-border bg-background shadow-[4px_4px_0_0_var(--border)]" contentClass="p-4">
      <Text class="text-base leading-[26px]">
        Jokester began sneaking into the castle in the middle of the night and leaving jokes all over
        the place: under the king&apos;s pillow, in his soup, even in the royal toilet. The king was
        furious, but he couldn&apos;t seem to stop Jokester. And then, one day, the people of the
        kingdom discovered that the jokes left by Jokester were so funny that they couldn&apos;t help
        but laugh. And once they started laughing, they couldn&apos;t stop.
      </Text>
    </ScrollArea>
  );
}
