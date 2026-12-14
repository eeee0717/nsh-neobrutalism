import { mount, Scroll, signal, Text, View, type InputRef } from "nsh";
import { Button } from "nsh-neobrutalism/button";
import { Input } from "nsh-neobrutalism/input";
import { Label } from "nsh-neobrutalism/label";
import { applyPalette } from "nsh-neobrutalism/theme";

function InputFixture() {
  let emailRef: InputRef | undefined;
  const controlled = signal("");
  const submitted = signal("");
  const maskedValue = signal("");
  const focusCount = signal(0);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-4 max-w-md">
        <Text testID="input-controlled-readout" class="text-sm font-medium text-foreground">
          {`Controlled: ${controlled()}`}
        </Text>
        <Text testID="input-submitted-readout" class="text-sm font-medium text-foreground">
          {`Submitted: ${submitted()}`}
        </Text>
        <Text testID="input-focus-count" class="text-sm font-medium text-foreground">
          {`Email focus count: ${focusCount()}`}
        </Text>
        <Text testID="input-palette" class="text-sm font-medium text-foreground">
          {`Palette: ${paletteLabel()}`}
        </Text>

        <View class="gap-1.5">
          <Label testID="input-email-label" targetRef={() => emailRef}>
            Email
          </Label>
          <Input
            ref={(el) => {
              emailRef = el;
            }}
            testID="input-controlled"
            accessibilityLabel="Email input"
            placeholder="name@example.com"
            keyboardType="email-address"
            value={controlled()}
            onChange={(e) => controlled.set(e.value)}
            onSubmit={(e) => submitted.set(e.text)}
            onFocus={() => focusCount.update((n) => n + 1)}
          />
        </View>

        <View class="gap-1.5">
          <Label>Uncontrolled</Label>
          <Input
            testID="input-uncontrolled"
            accessibilityLabel="Uncontrolled input"
            defaultValue="initial"
          />
        </View>

        <View class="gap-1.5">
          <Label>Password</Label>
          <Input
            testID="input-masked"
            accessibilityLabel="Password input"
            placeholder="Secret"
            masked
            value={maskedValue()}
            onChange={(e) => maskedValue.set(e.value)}
          />
        </View>

        <View class="gap-1.5">
          <Label>Invalid</Label>
          <Input
            testID="input-invalid"
            accessibilityLabel="Invalid input"
            defaultValue="bad@"
            invalid
          />
        </View>

        <View class="gap-1.5">
          <Label>Readonly</Label>
          <Input
            testID="input-readonly"
            accessibilityLabel="Readonly input"
            defaultValue="locked-value"
            readonly
          />
        </View>

        <View class="gap-1.5">
          <Label disabled>Disabled</Label>
          <Input
            testID="input-disabled"
            accessibilityLabel="Disabled input"
            defaultValue="cannot-edit"
            disabled
          />
        </View>

        <Button
          testID="input-palette-emerald"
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
mount(InputFixture);
