import { signal, Text, View } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Pagination` covering data-driven, ellipsis, compact, and declarative composition modes. */
export function PaginationDemo() {
  const dataPage = signal(3);
  const compactPage = signal(2);
  const declarativePage = signal(2);

  return (
    <View testID="demo-pagination" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Data-Driven Pagination (nsh/base)</CardTitle>
          <CardDescription>
            Controlled and uncontrolled page ranges with automatic Previous/Next bound disabling and ellipsis truncation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="gap-4">
            <Text class="text-xs font-bold text-foreground">
              {`Current data-driven page: ${dataPage()} of 12`}
            </Text>
            <Pagination
              page={dataPage()}
              totalPages={12}
              visiblePages={5}
              accessibilityLabel="Dataset pages"
              onChange={(e) => dataPage.set(e.page)}
            />
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Compact & Disabled Variants</CardTitle>
          <CardDescription>
            Narrow-screen compact layout with custom status readout and disabled state.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="gap-4">
            <Pagination
              page={compactPage()}
              totalPages={8}
              compact
              accessibilityLabel="Compact results"
              onChange={(e) => compactPage.set(e.page)}
            >
              <View class="px-2">
                <Text class="text-sm font-bold text-foreground">
                  {`Page ${compactPage()} of 8`}
                </Text>
              </View>
            </Pagination>

            <Pagination
              page={2}
              totalPages={5}
              disabled
              accessibilityLabel="Disabled pagination"
            />
          </View>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Declarative Sub-Component Composition</CardTitle>
          <CardDescription>
            Composable PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, and PaginationEllipsis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="gap-3">
            <Text class="text-xs font-bold text-foreground">
              {`Current declarative page: ${declarativePage()} of 3`}
            </Text>
            <Pagination accessibilityLabel="Custom navigation">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    disabled={declarativePage() <= 1}
                    onPress={() => declarativePage.update((p) => Math.max(1, p - 1))}
                  />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink
                    isActive={declarativePage() === 1}
                    onPress={() => declarativePage.set(1)}
                  >
                    1
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink
                    isActive={declarativePage() === 2}
                    onPress={() => declarativePage.set(2)}
                  >
                    2
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink
                    isActive={declarativePage() === 3}
                    onPress={() => declarativePage.set(3)}
                  >
                    3
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext
                    disabled={declarativePage() >= 3}
                    onPress={() => declarativePage.update((p) => Math.min(3, p + 1))}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
