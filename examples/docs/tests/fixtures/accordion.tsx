import { mount, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon } from "nsh-icon";
import { Plus } from "nsh-icon-lucide";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "nsh-neobrutalism/accordion";
import { applyPalette } from "nsh-neobrutalism/theme";

function KeepMountedCounter() {
  const count = signal(0);
  return (
    <View class="gap-2">
      <Text testID="acc-km-count" class="text-sm text-foreground">
        {`KeepMounted count: ${count()}`}
      </Text>
      <BaseButton
        testID="acc-km-inc"
        onPress={() => count.update((n) => n + 1)}
        class="self-start rounded-(--radius) border-2 border-border bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground"
      >
        Increment Kept
      </BaseButton>
    </View>
  );
}

function AccordionFixture() {
  const controlled = signal<string[]>(["c1"]);
  const controlledChanges = signal(0);
  const rawChangeEvents = signal(0);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary" contentClass="p-6">
      <View class="gap-6 max-w-2xl">
        {/* 1. Uncontrolled single mode with defaultValue, custom headerLevel, item disabled, and Chrome Icon override */}
        <Accordion
          testID="acc-single"
          defaultValue={["s1"]}
          accessibilityLabel="FAQ single accordion"
        >
          <AccordionItem testID="acc-s1-item" value="s1">
            <AccordionTrigger testID="acc-s1-trigger" headerLevel={2}>
              Is it accessible?
            </AccordionTrigger>
            <AccordionContent
              testID="acc-s1-content"
              accessibilityLabel="Is it accessible?"
            >
              Yes. It adheres to the WAI-ARIA disclosure pattern.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem testID="acc-s2-item" value="s2">
            <AccordionTrigger
              testID="acc-s2-trigger"
              icon={<Icon icon={Plus} size={16} testID="acc-custom-icon" />}
            >
              Can I override the chevron icon?
            </AccordionTrigger>
            <AccordionContent
              testID="acc-s2-content"
              accessibilityLabel="Can I override the chevron icon?"
              keepMounted
              classList={{ "py-8": true }}
            >
              <KeepMountedCounter />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem testID="acc-s3-item" value="s3" disabled>
            <AccordionTrigger testID="acc-s3-trigger">
              Disabled item section
            </AccordionTrigger>
            <AccordionContent
              testID="acc-s3-content"
              accessibilityLabel="Disabled item section"
            >
              Hidden disabled body.
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* 2. Controlled multiple mode with reveal spring */}
        <View class="gap-2">
          <Text testID="acc-controlled-readout" class="text-xs font-bold text-foreground">
            {`Controlled: [${controlled().join(",")}] (${controlledChanges()}/${rawChangeEvents()})`}
          </Text>
          <Accordion
            testID="acc-multi"
            multiple
            value={controlled()}
            onValueChange={(next) => {
              controlled.set(next);
              controlledChanges.update((n) => n + 1);
            }}
            onChange={() => {
              rawChangeEvents.update((n) => n + 1);
            }}
            accessibilityLabel="Controlled multiple accordion"
          >
            <AccordionItem testID="acc-c1-item" value="c1">
              <AccordionTrigger testID="acc-c1-trigger">
                Multi section one
              </AccordionTrigger>
              <AccordionContent
                testID="acc-c1-content"
                reveal
                accessibilityLabel="Multi section one"
              >
                First controlled multi panel.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem testID="acc-c2-item" value="c2">
              <AccordionTrigger testID="acc-c2-trigger">
                Multi section two
              </AccordionTrigger>
              <AccordionContent
                testID="acc-c2-content"
                reveal
                classList={{ "px-4 py-3 border-t-2 border-border": true }}
                accessibilityLabel="Multi section two"
              >
                Second controlled multi panel.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </View>

        {/* 3. Group disabled accordion */}
        <Accordion
          testID="acc-group-disabled"
          disabled
          defaultValue={["d1"]}
          accessibilityLabel="Disabled group accordion"
        >
          <AccordionItem testID="acc-d1-item" value="d1">
            <AccordionTrigger testID="acc-d1-trigger">
              Group disabled open item
            </AccordionTrigger>
            <AccordionContent
              testID="acc-d1-content"
              accessibilityLabel="Group disabled open item"
            >
              Remains open while group is disabled.
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Palette switch control */}
        <View class="flex flex-row items-center justify-between gap-3">
          <Text testID="acc-palette-label" class="text-sm font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <BaseButton
            testID="acc-palette-emerald"
            onPress={() => {
              applyPalette("emerald");
              paletteLabel.set("emerald");
            }}
            class="rounded-(--radius) border-2 border-border bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
          >
            Switch Emerald
          </BaseButton>
        </View>
      </View>
    </Scroll>
  );
}

applyPalette();
mount(AccordionFixture);
