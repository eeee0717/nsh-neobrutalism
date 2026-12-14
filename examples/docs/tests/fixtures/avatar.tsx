import { mount, Scroll, signal, Text, View } from "nsh";
import {
  Avatar,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
  type AvatarStatus,
} from "nsh-neobrutalism/avatar";
import { Button } from "nsh-neobrutalism/button";
import { applyPalette } from "nsh-neobrutalism/theme";

const AVATAR_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="#FFDC58"/><circle cx="48" cy="36" r="18" fill="#5294FF" stroke="#000000" stroke-width="4"/><path d="M18 84 C18 64 78 64 78 84" fill="#4ADE80" stroke="#000000" stroke-width="4"/></svg>',
  );

function AvatarFixture() {
  const paletteLabel = signal("green");
  const svgStatus = signal<AvatarStatus | "none">("none");
  const remoteStatus = signal<AvatarStatus | "none">("none");
  const delayedStatus = signal<AvatarStatus | "none">("none");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-6 max-w-xl">
        {/* Sizes + initials fallback */}
        <View class="flex flex-row items-center gap-4">
          <Avatar testID="avatar-sm" size="sm" name="Ada Lovelace" />
          <Avatar testID="avatar-default" name="Grace Hopper" />
          <Avatar testID="avatar-lg" size="lg" name="Alan Turing" />
        </View>

        {/* Image loading + custom fallback + explicit/decorative a11y */}
        <View class="flex flex-row items-center gap-4">
          <Avatar
            testID="avatar-image"
            size="lg"
            src={AVATAR_SVG}
            name="Katherine Johnson"
            onStatusChange={({ status }) => svgStatus.set(status)}
          />
          <Avatar
            testID="avatar-custom-fallback"
            name="Anonymous User"
            accessibilityLabel="Guest profile"
            fallback={<Text testID="avatar-custom-glyph">??</Text>}
          />
          <Avatar
            testID="avatar-decorative"
            name="Decorative Person"
            accessibilityLabel=""
          />
        </View>

        {/* AvatarBadge across sizes */}
        <View class="flex flex-row items-center gap-5">
          <Avatar
            testID="avatar-badge-host-sm"
            size="sm"
            name="Linus Torvalds"
            accessibilityLabel="Linus Torvalds, online"
          >
            <AvatarBadge testID="avatar-badge-sm" />
          </Avatar>
          <Avatar
            testID="avatar-badge-host-default"
            src={AVATAR_SVG}
            name="Barbara Liskov"
            accessibilityLabel="Barbara Liskov, busy"
          >
            <AvatarBadge
              testID="avatar-badge-default"
              class="bg-destructive"
            />
          </Avatar>
          <Avatar
            testID="avatar-badge-host-lg"
            size="lg"
            name="Ken Thompson"
            accessibilityLabel="Ken Thompson, available"
          >
            <AvatarBadge testID="avatar-badge-lg" />
          </Avatar>
        </View>

        {/* AvatarGroup: auto overflow from 5 children with limit=3 */}
        <AvatarGroup
          testID="avatar-group-auto"
          limit={3}
          accessibilityLabel="Core team, 5 members"
        >
          <Avatar testID="group-member-1" name="Alpha One" />
          <Avatar testID="group-member-2" name="Beta Two" />
          <Avatar testID="group-member-3" name="Gamma Three" />
          <Avatar testID="group-member-4" name="Delta Four" />
          <Avatar testID="group-member-5" name="Epsilon Five" />
        </AvatarGroup>

        {/* AvatarGroup: explicit total + explicit AvatarGroupCount overflow */}
        <AvatarGroup
          testID="avatar-group-explicit"
          limit={2}
          total={7}
          accessibilityLabel="Engineering team"
          overflow={
            <AvatarGroupCount testID="avatar-group-explicit-count">
              +5
            </AvatarGroupCount>
          }
        >
          <Avatar testID="explicit-member-1" src={AVATAR_SVG} name="Zeta Six" />
          <Avatar testID="explicit-member-2" name="Eta Seven" />
        </AvatarGroup>

        {/* AvatarGroup: total without explicit overflow prop */}
        <AvatarGroup
          testID="avatar-group-total-auto"
          size="sm"
          limit={2}
          total={6}
          accessibilityLabel="Reviewers"
        >
          <Avatar testID="sm-group-member-1" name="Iota Eight" />
          <Avatar testID="sm-group-member-2" name="Kappa Nine" />
        </AvatarGroup>

        {/* Remote image failure + fallbackDelay */}
        <View class="flex flex-row items-center gap-4">
          <Avatar
            testID="avatar-remote"
            src="https://cdn.example.com/avatars/broken.png"
            name="Margaret Hamilton"
            onStatusChange={({ status }) => remoteStatus.set(status)}
          />
          <Avatar
            testID="avatar-delayed"
            src="https://cdn.example.com/avatars/slow.png"
            name="Donald Knuth"
            fallbackDelay={300}
            onStatusChange={({ status }) => delayedStatus.set(status)}
          />
        </View>

        <View class="gap-1">
          <Text testID="avatar-svg-status">{`SvgStatus: ${svgStatus()}`}</Text>
          <Text testID="avatar-remote-status">{`RemoteStatus: ${remoteStatus()}`}</Text>
          <Text testID="avatar-delayed-status">{`DelayedStatus: ${delayedStatus()}`}</Text>
        </View>

        <View class="flex flex-row items-center gap-3">
          <Button
            testID="avatar-palette-rose"
            label={`Palette: ${paletteLabel()}`}
            variant="neutral"
            size="sm"
            onPress={() => {
              applyPalette("rose");
              paletteLabel.set("rose");
            }}
          />
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(AvatarFixture);
