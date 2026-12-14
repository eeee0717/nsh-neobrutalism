import { mount, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon } from "nsh-icon";
import { ArrowLeft, ArrowRight } from "nsh-icon-lucide";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "nsh-neobrutalism/pagination";
import { applyPalette } from "nsh-neobrutalism/theme";

function PaginationFixture() {
  const controlledPage = signal(1);
  const uncontrolledPage = signal(5);
  const declarativePage = signal(2);
  const compactPage = signal(2);
  const lastHref = signal("(none)");
  const paletteLabel = signal("green");

  return (
    <Scroll class="flex-1 bg-secondary p-6">
      <View class="gap-6 max-w-2xl">
        <Text testID="pg-log" class="text-sm font-bold text-foreground">
          {`Controlled: ${controlledPage()} | Uncontrolled: ${uncontrolledPage()} | Declarative: ${declarativePage()} | Compact: ${compactPage()} | Href: ${lastHref()}`}
        </Text>

        {/* Controlled data-driven Pagination (nsh/base Pagination) */}
        <Pagination
          testID="pg-controlled"
          page={controlledPage()}
          totalPages={5}
          accessibilityLabel="Controlled pages"
          previousAccessibilityLabel="Controlled prev"
          nextAccessibilityLabel="Controlled next"
          onChange={(e) => controlledPage.set(e.page)}
        />

        {/* Uncontrolled large-range Pagination with ellipses */}
        <Pagination
          testID="pg-ellipsis"
          defaultPage={5}
          totalPages={12}
          visiblePages={5}
          accessibilityLabel="Large archive pages"
          previousAccessibilityLabel="Archive prev"
          nextAccessibilityLabel="Archive next"
          onChange={(e) => uncontrolledPage.set(e.page)}
        />

        {/* Compact + icon overrides */}
        <Pagination
          testID="pg-compact"
          page={compactPage()}
          totalPages={6}
          compact
          accessibilityLabel="Compact pages"
          previousAccessibilityLabel="Compact prev"
          nextAccessibilityLabel="Compact next"
          previousIcon={<Icon icon={ArrowLeft} size={16} />}
          nextIcon={<Icon icon={ArrowRight} size={16} />}
          onChange={(e) => compactPage.set(e.page)}
        >
          <View class="px-2">
            <Text testID="pg-compact-text" class="text-sm font-bold text-foreground">
              {`Page ${compactPage()} of 6`}
            </Text>
          </View>
        </Pagination>

        {/* Disabled data-driven Pagination */}
        <Pagination
          testID="pg-disabled"
          page={2}
          totalPages={4}
          disabled
          accessibilityLabel="Disabled pages"
          previousAccessibilityLabel="Disabled prev"
          nextAccessibilityLabel="Disabled next"
        />

        {/* Declarative sub-Component composition mode (buttons + href link) */}
        <Pagination
          testID="pg-declarative"
          accessibilityLabel="Declarative pagination"
        >
          <PaginationContent testID="pg-decl-content">
            <PaginationItem>
              <PaginationPrevious
                testID="pg-decl-prev"
                disabled={declarativePage() <= 1}
                onPress={() => declarativePage.update((p) => Math.max(1, p - 1))}
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink
                testID="pg-decl-1"
                href="/page/1"
                openWith="app"
                isActive={declarativePage() === 1}
                onOpen={(e) => lastHref.set(e.href)}
                onPress={() => declarativePage.set(1)}
              >
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink
                testID="pg-decl-2"
                isActive={declarativePage() === 2}
                onPress={() => declarativePage.set(2)}
              >
                2
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink
                testID="pg-decl-3"
                isActive={declarativePage() === 3}
                onPress={() => declarativePage.set(3)}
              >
                3
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis testID="pg-decl-ellipsis" />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                testID="pg-decl-next"
                disabled={declarativePage() >= 3}
                onPress={() => declarativePage.update((p) => Math.min(3, p + 1))}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>

        {/* Declarative disabled context propagation */}
        <Pagination
          testID="pg-decl-disabled-nav"
          disabled
          accessibilityLabel="Declarative disabled"
        >
          <PaginationContent>
            <PaginationItem>
              <PaginationLink testID="pg-decl-disabled-link" onPress={() => {}}>
                1
              </PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>

        <View class="flex flex-row items-center justify-between gap-3">
          <Text testID="pg-palette-label" class="text-sm font-bold text-foreground">
            {`Palette: ${paletteLabel()}`}
          </Text>
          <BaseButton
            testID="pg-palette-emerald"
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
mount(PaginationFixture);
