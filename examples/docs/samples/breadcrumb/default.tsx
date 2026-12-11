import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DropdownMenu,
  DropdownMenuItem,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Breadcrumb>
      <BreadcrumbList class="min-[480px]:gap-2.5">
        <BreadcrumbItem>
          <BreadcrumbLink href="https://www.neobrutalism.dev">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <DropdownMenu
            trigger={
              <Button variant="noShadow" accessibilityLabel="Toggle menu" class="size-4 border-0 bg-transparent p-0 text-foreground">
                <BreadcrumbEllipsis class="size-4" />
              </Button>
            }
          >
            <DropdownMenuItem>Documentation</DropdownMenuItem>

            <DropdownMenuItem>Themes</DropdownMenuItem>

            <DropdownMenuItem>GitHub</DropdownMenuItem>
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/components">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
