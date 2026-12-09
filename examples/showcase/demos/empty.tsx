import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Terminal } from "nsh-icon-lucide";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Empty` covering `icon` and `default` media variants and actions. */
export function EmptyDemo() {
  const createdCount = signal(0);

  return (
    <View testID="demo-empty" class="gap-6">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon icon={Terminal} size={20} />
          </EmptyMedia>
          <EmptyTitle>No Projects Yet</EmptyTitle>
          <EmptyDescription>
            You haven't created any projects yet. Get started by creating your first project.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <View class="flex flex-row flex-wrap items-center justify-center gap-3">
            <Button
              testID="demo-empty-create"
              label="Create Project"
              size="sm"
              onPress={() => createdCount.update((n) => n + 1)}
            />
            <Button
              testID="demo-empty-reset"
              label="Reset"
              size="sm"
              variant="neutral"
              onPress={() => createdCount.set(0)}
            />
          </View>
          <Text testID="demo-empty-count" class="text-xs font-bold text-foreground">
            {`Projects created: ${createdCount()}`}
          </Text>
        </EmptyContent>
      </Empty>

      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="default">
            <Icon icon={Terminal} size={28} class="text-foreground" />
          </EmptyMedia>
          <EmptyTitle>Default Media Variant</EmptyTitle>
          <EmptyDescription>
            EmptyMedia with variant="default" renders an unframed Content Icon.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </View>
  );
}
