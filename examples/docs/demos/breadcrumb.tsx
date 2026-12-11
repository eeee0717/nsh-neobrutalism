import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Slash } from "nsh-icon-lucide";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-neobrutalism";

/** Isolated showcase demo for `Breadcrumb` covering links, ellipsis, current-page state, and custom separators. */
export function BreadcrumbDemo() {
  const lastDestination = signal("/docs/components/breadcrumb");

  return (
    <View testID="demo-breadcrumb" class="gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Default Breadcrumb with Ellipsis</CardTitle>
          <CardDescription>
            Navigation landmark trail with interactive nsh/base Link items, collapsed ellipsis, and bold current-page indicator.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text class="text-xs font-bold text-foreground">
            {`Active destination: ${lastDestination()}`}
          </Text>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink
                  href="/docs"
                  openWith="app"
                  onOpen={(e) => lastDestination.set(e.href)}
                >
                  Docs
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbEllipsis />
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink
                  href="/docs/components"
                  openWith="app"
                  onOpen={(e) => lastDestination.set(e.href)}
                >
                  Components
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Custom Separators & Disabled Segment</CardTitle>
          <CardDescription>
            Supports custom string separators, Chrome Icon overrides, and disabled links.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View class="gap-4">
            <Breadcrumb accessibilityLabel="Slash separated trail">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    href="/workspace"
                    openWith="app"
                    onOpen={(e) => lastDestination.set(e.href)}
                  >
                    Workspace
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    href="/workspace/navigation"
                    openWith="app"
                    onOpen={(e) => lastDestination.set(e.href)}
                  >
                    Navigation
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator icon={<Icon icon={Slash} size={14} />} />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/workspace/locked" disabled>
                    Locked
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage>Overview</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
