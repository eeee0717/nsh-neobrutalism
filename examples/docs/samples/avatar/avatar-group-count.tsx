import { Avatar, AvatarGroup, AvatarGroupCount } from "nsh-neobrutalism";

export default function Example() {
  return (
    <AvatarGroup class="grayscale">
      <Avatar name="CN" src="https://github.com/shadcn.png" />
      <Avatar name="LR" src="https://github.com/maxleiter.png" />
      <Avatar name="ER" src="https://github.com/evilrabbit.png" />
      <AvatarGroupCount>+3</AvatarGroupCount>
    </AvatarGroup>
  );
}
