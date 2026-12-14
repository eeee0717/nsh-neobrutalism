import { mount, Scroll, signal, Text, View } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "nsh-neobrutalism/progress";
import { applyPalette } from "nsh-neobrutalism/theme";

function ProgressFixture() {
  const value = signal(60);
  const stepValue = signal(3);
  const indeterminate = signal(false);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-6 max-w-xl">
        <Text testID="palette-label" class="text-sm text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        {/* Shorthand mode */}
        <Progress
          testID="progress-shorthand"
          value={value()}
          accessibilityLabel="Shorthand progress"
        />

        {/* Compound mode: label + value above track + indicator */}
        <Progress
          testID="progress-compound"
          value={value()}
          accessibilityLabel="Upload progress"
        >
          <ProgressLabel testID="progress-label">Uploading assets</ProgressLabel>
          <ProgressValue testID="progress-value" />
          <ProgressTrack testID="progress-track">
            <ProgressIndicator testID="progress-indicator" />
          </ProgressTrack>
        </Progress>

        {/* Compound header without explicit ProgressTrack */}
        <Progress
          testID="progress-header-only"
          value={value()}
          accessibilityLabel="Header only progress"
        >
          <ProgressLabel>Syncing</ProgressLabel>
          <ProgressValue />
        </Progress>

        {/* Custom min/max normalization & clamping */}
        <Progress
          testID="progress-minmax"
          value={stepValue()}
          min={1}
          max={5}
          accessibilityLabel="Steps progress"
        >
          <ProgressLabel>Step</ProgressLabel>
          <ProgressValue testID="progress-minmax-value" />
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>

        {/* Edge clamping: below min and above max */}
        <Progress
          testID="progress-clamp-low"
          value={-25}
          min={0}
          max={100}
          accessibilityLabel="Low clamp"
        />
        <Progress
          testID="progress-clamp-high"
          value={150}
          min={0}
          max={100}
          accessibilityLabel="High clamp"
        />

        {/* Indeterminate */}
        <Progress
          testID="progress-indeterminate"
          indeterminate={indeterminate()}
          value={40}
          accessibilityLabel="Connecting"
        >
          <ProgressLabel>Connecting</ProgressLabel>
          <ProgressValue testID="progress-indeterminate-value" />
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>

        <View class="flex flex-row flex-wrap gap-3">
          <Button
            testID="btn-set-0"
            label="0%"
            size="sm"
            onPress={() => value.set(0)}
          />
          <Button
            testID="btn-set-75"
            label="75%"
            size="sm"
            onPress={() => value.set(75)}
          />
          <Button
            testID="btn-set-100"
            label="100%"
            size="sm"
            onPress={() => value.set(100)}
          />
          <Button
            testID="btn-toggle-indeterminate"
            label="Toggle Indeterminate"
            size="sm"
            variant="neutral"
            onPress={() => indeterminate.update((v) => !v)}
          />
          <Button
            testID="btn-palette-emerald"
            label="Emerald"
            size="sm"
            variant="neutral"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
          />
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(ProgressFixture);
