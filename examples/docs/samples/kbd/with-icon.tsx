import { Icon } from "nsh-icon";
import { ArrowLeft, ArrowRight, CircleDashed } from "nsh-icon-lucide";
import { Kbd, KbdGroup } from "nsh-neobrutalism";

export default function Example() {
  return (
    <KbdGroup>
      <Kbd>
        <Icon icon={CircleDashed} size={12} />
      </Kbd>
      <Kbd>
        <Icon icon={ArrowLeft} size={12} />
      </Kbd>
      <Kbd>
        <Icon icon={ArrowRight} size={12} />
      </Kbd>
    </KbdGroup>
  );
}
