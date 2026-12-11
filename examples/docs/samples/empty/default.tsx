import { windowSize } from "nsh";
import { Icon } from "nsh-icon";
import { Folder, Plus } from "nsh-icon-lucide";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Empty class={windowSize().width >= 480 ? "max-w-md p-12" : "max-w-md"}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={Folder} size={20} />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          You haven&apos;t created any projects yet. Get started by creating your first project.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <Icon icon={Plus} size={16} />
          Create project
        </Button>
      </EmptyContent>
    </Empty>
  );
}
