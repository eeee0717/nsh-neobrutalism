import { mount, Scroll, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Terminal } from "nsh-icon-lucide";
import { Button } from "nsh-neobrutalism/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-neobrutalism/empty";
import { applyPalette } from "nsh-neobrutalism/theme";

function EmptyFixture() {
  const created = signal(0);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-background p-6">
      <View class="gap-6 max-w-xl">
        <Text testID="empty-created-count" class="text-sm font-bold text-foreground">
          {`Created projects: ${created()}`}
        </Text>

        <Empty testID="empty-icon-variant" accessibilityLabel="No projects empty state">
          <EmptyHeader>
            <EmptyMedia testID="empty-media-icon" variant="icon">
              <Icon icon={Terminal} size={20} />
            </EmptyMedia>
            <EmptyTitle>No Projects Yet</EmptyTitle>
            <EmptyDescription>
              You have not created any projects yet. Get started by creating your first project.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <View class="flex flex-row gap-3">
              <Button
                testID="empty-create-btn"
                label="Create Project"
                size="sm"
                onPress={() => created.update((n) => n + 1)}
              />
              <Button
                testID="empty-palette-rose"
                label={`Palette: ${paletteLabel()}`}
                size="sm"
                variant="neutral"
                onPress={() => {
                  applyPalette("rose");
                  paletteLabel.set("rose");
                }}
              />
            </View>
          </EmptyContent>
        </Empty>

        <Empty
          testID="empty-default-variant"
          accessibilityLabel="Custom empty state"
          class="bg-primary text-primary-foreground"
        >
          <EmptyHeader>
            <EmptyMedia testID="empty-media-default" variant="default">
              <Icon icon={Terminal} size={24} class="text-primary-foreground" />
            </EmptyMedia>
            <EmptyTitle class="text-primary-foreground">Nothing Found</EmptyTitle>
            <EmptyDescription class="text-primary-foreground">
              Try adjusting your search query.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(EmptyFixture);
