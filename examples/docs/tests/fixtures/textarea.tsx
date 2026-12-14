import { mount, Scroll, signal, Text, View, type InputRef } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { Label } from "nsh-neobrutalism/label";
import { Textarea } from "nsh-neobrutalism/textarea";
import { applyPalette } from "nsh-neobrutalism/theme";

function TextareaFixture() {
  let notesRef: InputRef | undefined;
  const controlled = signal("");
  const focusCount = signal(0);
  const contentHeight = signal(0);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-md">
        <Text testID="ta-controlled-readout" class="text-sm font-medium text-foreground">
          {`Controlled: ${controlled().replaceAll("\n", "\\n")}`}
        </Text>
        <Text testID="ta-focus-count" class="text-sm font-medium text-foreground">
          {`Notes focus count: ${focusCount()}`}
        </Text>
        <Text testID="ta-content-height" class="text-sm font-medium text-foreground">
          {`Content height: ${contentHeight()}`}
        </Text>
        <Text testID="ta-palette" class="text-sm font-medium text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        <View class="gap-1.5">
          <Label testID="ta-notes-label" targetRef={() => notesRef}>
            Notes
          </Label>
          <Textarea
            ref={(el) => {
              notesRef = el;
            }}
            testID="ta-controlled"
            accessibilityLabel="Notes textarea"
            placeholder="Write multiline notes..."
            value={controlled()}
            onChange={(e) => controlled.set(e.value)}
            onContentSizeChange={(e) => contentHeight.set(e.size.height)}
            onFocus={() => focusCount.update((n) => n + 1)}
          />
        </View>

        <View class="gap-1.5">
          <Label>Tall custom minHeight</Label>
          <Textarea
            testID="ta-tall"
            accessibilityLabel="Tall textarea"
            minHeight={140}
            style={{ opacity: 0.95 }}
            defaultValue="Starts tall"
          />
        </View>

        <View class="gap-1.5">
          <Label>Invalid</Label>
          <Textarea
            testID="ta-invalid"
            accessibilityLabel="Invalid textarea"
            defaultValue="Needs details"
            invalid
          />
        </View>

        <View class="gap-1.5">
          <Label>Readonly</Label>
          <Textarea
            testID="ta-readonly"
            accessibilityLabel="Readonly textarea"
            defaultValue="Read-only notes"
            readonly
          />
        </View>

        <View class="gap-1.5">
          <Label disabled>Disabled</Label>
          <Textarea
            testID="ta-disabled"
            accessibilityLabel="Disabled textarea"
            defaultValue="Disabled notes"
            disabled
          />
        </View>

        <Button
          testID="ta-palette-emerald"
          label="Switch Emerald"
          size="sm"
          variant="neutral"
          onPress={() => {
            applyPalette("emerald");
            paletteLabel.set("emerald");
          }}
        />
      </View>
    </Scroll>
  );
}

applyPalette();
mount(TextareaFixture);
