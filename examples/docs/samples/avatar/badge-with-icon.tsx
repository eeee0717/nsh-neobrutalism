import { Icon } from "nsh-icon";
import { Plus } from "nsh-icon-lucide";
import { Avatar, AvatarBadge } from "nsh-neobrutalism";

export default function Example() {
  return (
    <Avatar name="PP" src="https://github.com/pranathip.png" class="grayscale">
      <AvatarBadge>
        <Icon icon={Plus} size={8} />
      </AvatarBadge>
    </Avatar>
  );
}
