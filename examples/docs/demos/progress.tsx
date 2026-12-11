import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Progress` covering shorthand, compound headers, min/max normalization, and indeterminate mode. */
export function ProgressDemo() {
  const value = signal(66);
  const step = signal(3);
  const indeterminate = signal(false);

  return (
    <View testID="demo-progress" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Determinate &amp; Compound Progress</CardTitle>
          <CardDescription>
            Supports both shorthand bars and compound ProgressLabel / ProgressValue cleanly above the track.
          </CardDescription>
        </CardHeader>

        <CardContent class="gap-5">
          <View class="gap-2">
            <Text class="text-xs font-bold uppercase text-foreground">
              Shorthand
            </Text>
            <Progress
              testID="demo-progress-shorthand"
              value={value()}
              accessibilityLabel="Deployment progress"
            />
          </View>

          <Progress
            testID="demo-progress-compound"
            value={value()}
            accessibilityLabel="Bundle upload progress"
          >
            <ProgressLabel>Uploading bundle</ProgressLabel>
            <ProgressValue />
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
          </Progress>

          <Progress
            testID="demo-progress-steps"
            value={step()}
            min={0}
            max={5}
            accessibilityLabel="Setup steps"
          >
            <ProgressLabel>{`Setup step ${step()} of 5`}</ProgressLabel>
            <ProgressValue />
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
          </Progress>
        </CardContent>

        <CardFooter>
          <Button
            testID="demo-progress-dec"
            label="-15%"
            size="sm"
            variant="neutral"
            onPress={() => value.update((v) => Math.max(0, v - 15))}
          />
          <Button
            testID="demo-progress-inc"
            label="+15%"
            size="sm"
            onPress={() => value.update((v) => Math.min(100, v + 15))}
          />
          <Button
            testID="demo-progress-step"
            label="Next Step"
            size="sm"
            variant="neutral"
            onPress={() => step.update((s) => (s >= 5 ? 0 : s + 1))}
          />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Indeterminate Progress</CardTitle>
          <CardDescription>
            Suppresses numeric accessibility values while work duration is unknown.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Progress
            testID="demo-progress-indeterminate"
            value={45}
            indeterminate={indeterminate()}
            accessibilityLabel="Syncing workspace"
          >
            <ProgressLabel>
              {indeterminate() ? "Connecting to server..." : "Connected (45%)"}
            </ProgressLabel>
            <ProgressValue />
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
          </Progress>
        </CardContent>

        <CardFooter>
          <Button
            testID="demo-progress-toggle-indeterminate"
            label={indeterminate() ? "Set Determinate" : "Set Indeterminate"}
            size="sm"
            onPress={() => indeterminate.update((v) => !v)}
          />
        </CardFooter>
      </Card>
    </View>
  );
}
