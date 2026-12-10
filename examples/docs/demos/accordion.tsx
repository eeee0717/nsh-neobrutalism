import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Plus } from "nsh-icon-lucide";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Accordion` covering single/multiple modes, controlled/uncontrolled state, reveal springs, disabled items, and Chrome Icon overrides. */
export function AccordionDemo() {
  const openItems = signal<string[]>(["tokens"]);

  return (
    <View testID="demo-accordion" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Single Mode (Uncontrolled)</CardTitle>
          <CardDescription>
            Bordered 4px-shadowed disclosure sections with rotating ChevronDown Chrome Icon, Chrome Icon override, and per-item disabled state.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion defaultValue={["a11y"]} accessibilityLabel="Frequently asked questions">
            <AccordionItem value="a11y">
              <AccordionTrigger headerLevel={2}>
                Is it accessible?
              </AccordionTrigger>
              <AccordionContent accessibilityLabel="Is it accessible?">
                Yes. Each item wraps its trigger in an AccordionHeader and exposes group, header, button, and region semantics for screen readers.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="icon">
              <AccordionTrigger icon={<Icon icon={Plus} size={16} />}>
                Can I customize the disclosure Chrome Icon?
              </AccordionTrigger>
              <AccordionContent accessibilityLabel="Can I customize the disclosure Chrome Icon?">
                Pass any JSX element via the icon prop to replace the default rotating ChevronDown glyph.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="disabled" disabled>
              <AccordionTrigger>
                Disabled section
              </AccordionTrigger>
              <AccordionContent accessibilityLabel="Disabled section">
                This section cannot be toggled while disabled.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex-row items-start justify-between">
          <View class="gap-1.5 flex-1">
            <CardTitle>Multiple Mode, Reveal Spring & Controlled State</CardTitle>
            <CardDescription>
              Keep several sections open simultaneously with native height reveal animation and external state controls.
            </CardDescription>
          </View>
          <Button
            testID="demo-accordion-toggle-all"
            label={openItems().length === 2 ? "Collapse All" : "Expand All"}
            size="xs"
            variant="neutral"
            onPress={() =>
              openItems.set(openItems().length === 2 ? [] : ["tokens", "motion"])
            }
          />
        </CardHeader>
        <CardContent>
          <Text testID="demo-accordion-open-state" class="text-xs font-bold text-foreground">
            {`Open items: ${openItems().length > 0 ? openItems().join(", ") : "none"}`}
          </Text>
          <Accordion
            multiple
            value={openItems()}
            onValueChange={(next) => openItems.set(next)}
            accessibilityLabel="Design system architecture"
          >
            <AccordionItem value="tokens">
              <AccordionTrigger>
                Zero-warning Theme tokens
              </AccordionTrigger>
              <AccordionContent reveal keepMounted accessibilityLabel="Zero-warning Theme tokens">
                All borders, backgrounds, and hard shadows resolve through built-in NSH slots with zero unknown-class warnings.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="motion">
              <AccordionTrigger>
                Scoped transitions & reveal springs
              </AccordionTrigger>
              <AccordionContent reveal accessibilityLabel="Scoped transitions & reveal springs">
                The chevron rotates via a scoped 150ms transform transition without transition-all, while panels spring natively on reveal.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Group Disabled</CardTitle>
          <CardDescription>
            Setting disabled on Accordion locks every trigger while keeping initially open content legible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion disabled defaultValue={["locked"]} accessibilityLabel="Locked sections">
            <AccordionItem value="locked">
              <AccordionTrigger>Read-only policy summary</AccordionTrigger>
              <AccordionContent accessibilityLabel="Read-only policy summary">
                Triggers are dimmed and ignore pointer or keyboard activation while the group is disabled.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </View>
  );
}
