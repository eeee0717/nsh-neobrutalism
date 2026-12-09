import { Text, View } from "nsh";
import {
  Avatar,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

const PORTRAIT_BLUE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="#FFDC58"/><circle cx="48" cy="36" r="18" fill="#5294FF" stroke="#000000" stroke-width="4"/><path d="M18 84 C18 64 78 64 78 84" fill="#4ADE80" stroke="#000000" stroke-width="4"/></svg>',
  );

const PORTRAIT_VIOLET =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="#C4B5FD"/><circle cx="48" cy="36" r="18" fill="#FF6B6B" stroke="#000000" stroke-width="4"/><path d="M18 84 C18 64 78 64 78 84" fill="#FFDC58" stroke="#000000" stroke-width="4"/></svg>',
  );

/** Isolated showcase demo for `Avatar`, `AvatarBadge`, `AvatarGroup`, and `AvatarGroupCount`. */
export function AvatarDemo() {
  return (
    <View testID="demo-avatar" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Sizes & Fallbacks</CardTitle>
          <CardDescription>
            Circular 2px-bordered avatars in sm, default, and lg sizes with image loading, automatic uppercase initials, and custom fallback slots.
          </CardDescription>
        </CardHeader>
        <CardContent class="flex flex-row flex-wrap items-center gap-5">
          <Avatar testID="demo-avatar-sm" size="sm" name="Ada Lovelace" />
          <Avatar testID="demo-avatar-default" src={PORTRAIT_BLUE} name="Grace Hopper" />
          <Avatar testID="demo-avatar-lg" size="lg" src={PORTRAIT_VIOLET} name="Alan Turing" />
          <Avatar
            name="Unknown Guest"
            accessibilityLabel="Guest profile"
            fallback={<Text class="text-xs font-bold text-primary-foreground">?</Text>}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Presence Badges</CardTitle>
          <CardDescription>
            AvatarBadge overlays scale proportionally with their parent Avatar without clipping.
          </CardDescription>
        </CardHeader>
        <CardContent class="flex flex-row flex-wrap items-center gap-6">
          <Avatar size="sm" name="Linus Torvalds" accessibilityLabel="Linus Torvalds, online">
            <AvatarBadge />
          </Avatar>
          <Avatar src={PORTRAIT_BLUE} name="Barbara Liskov" accessibilityLabel="Barbara Liskov, busy">
            <AvatarBadge class="bg-destructive" />
          </Avatar>
          <Avatar size="lg" name="Ken Thompson" accessibilityLabel="Ken Thompson, offline">
            <AvatarBadge class="bg-secondary" />
          </Avatar>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Avatar Groups & Overflow Counts</CardTitle>
          <CardDescription>
            Overlapping stacks capped by limit with automatic +N badges or custom AvatarGroupCount slots.
          </CardDescription>
        </CardHeader>
        <CardContent class="gap-4">
          <AvatarGroup limit={3} accessibilityLabel="Core team, 5 members">
            <Avatar src={PORTRAIT_BLUE} name="Ada Lovelace" />
            <Avatar src={PORTRAIT_VIOLET} name="Grace Hopper" />
            <Avatar name="Alan Turing" />
            <Avatar name="Katherine Johnson" />
            <Avatar name="Margaret Hamilton" />
          </AvatarGroup>

          <AvatarGroup
            size="sm"
            limit={2}
            total={7}
            accessibilityLabel="Reviewers, 7 members"
            overflow={<AvatarGroupCount class="bg-primary text-primary-foreground">+5</AvatarGroupCount>}
          >
            <Avatar name="Donald Knuth" />
            <Avatar name="Edsger Dijkstra" />
          </AvatarGroup>
        </CardContent>
      </Card>
    </View>
  );
}
