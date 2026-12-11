import { Button, HoverCard, HoverCardContent } from "nsh-neobrutalism";

export default function Example() {
  return (
    <HoverCard trigger={<Button variant="noShadow">Hover</Button>}>
      <HoverCardContent>The React Framework – created and maintained by @vercel.</HoverCardContent>
    </HoverCard>
  );
}
