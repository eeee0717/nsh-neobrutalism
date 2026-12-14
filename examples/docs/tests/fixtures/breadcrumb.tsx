import { mount, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon } from "nsh-icon";
import { ArrowRight, Slash } from "nsh-icon-lucide";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "nsh-neobrutalism/breadcrumb";
import { applyPalette } from "nsh-neobrutalism/theme";

function BreadcrumbFixture() {
  const lastNav = signal("(none)");
  const pressCount = signal(0);
  const rtl = signal(false);
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-6 max-w-2xl">
        <Text testID="bc-log" class="text-sm font-bold text-foreground">
          {`Nav: ${lastNav()} (${pressCount()})`}
        </Text>

        {/* Standard Breadcrumb with Ellipsis, Links, and BreadcrumbPage */}
        <Breadcrumb testID="bc-default">
          <BreadcrumbList testID="bc-default-list">
            <BreadcrumbItem>
              <BreadcrumbLink
                testID="bc-link-home"
                href="/home"
                openWith="app"
                onOpen={(e) => lastNav.set(e.href)}
                onPress={() => pressCount.update((n) => n + 1)}
              >
                Home
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator testID="bc-sep-default" />
            <BreadcrumbItem>
              <BreadcrumbEllipsis testID="bc-ellipsis-default" />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                testID="bc-link-components"
                href="/docs/components"
                openWith="app"
                onOpen={(e) => lastNav.set(e.href)}
                onPress={() => pressCount.update((n) => n + 1)}
              >
                Components
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage testID="bc-page-current">Breadcrumb</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Custom separator (text + icon override), custom ellipsis icon, and disabled link */}
        <Breadcrumb
          testID="bc-custom"
          accessibilityLabel="Custom documentation path"
        >
          <BreadcrumbList
            style={rtl() ? { direction: "rtl" } : undefined}
          >
            <BreadcrumbItem>
              <BreadcrumbLink
                testID="bc-custom-root"
                href="/v0.3"
                openWith="app"
                onOpen={(e) => lastNav.set(e.href)}
              >
                v0.3
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator testID="bc-sep-slash">/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbEllipsis
                testID="bc-ellipsis-custom"
                accessibilityLabel="Collapsed segments"
                icon={<Icon icon={ArrowRight} size={14} />}
              />
            </BreadcrumbItem>
            <BreadcrumbSeparator
              testID="bc-sep-icon"
              icon={<Icon icon={Slash} size={14} />}
            />
            <BreadcrumbItem>
              <BreadcrumbLink
                testID="bc-link-disabled"
                href="/locked"
                disabled
                onPress={() => pressCount.update((n) => n + 1)}
              >
                Locked
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage testID="bc-custom-page">Navigation</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <View class="flex flex-row items-center justify-between gap-3">
          <BaseButton
            testID="bc-toggle-rtl"
            onPress={() => rtl.update((v) => !v)}
            class="rounded-(--radius) border-2 border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground"
          >
            {rtl() ? "RTL: On" : "RTL: Off"}
          </BaseButton>
          <Text testID="bc-palette-label" class="text-sm font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <BaseButton
            testID="bc-palette-emerald"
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
mount(BreadcrumbFixture);
