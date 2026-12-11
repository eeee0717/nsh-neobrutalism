import { Icon } from "nsh-icon";
import { ChevronDown, Dot } from "nsh-icon-lucide";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
} from "nsh-neobrutalism";

export default function Example() {
  return (
    <Breadcrumb>
      <BreadcrumbList class="min-[480px]:gap-2.5">
        <BreadcrumbItem>
          <BreadcrumbLink href="https://www.neobrutalism.dev">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Icon icon={Dot} size={14} />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <DropdownMenu
            trigger={
              <Button variant="noShadow" class="h-5 gap-1 border-0 bg-transparent p-0 text-foreground">
                Components
                <Icon icon={ChevronDown} size={14} />
              </Button>
            }
          >
            <DropdownMenuGroup>
              <DropdownMenuItem>Documentation</DropdownMenuItem>
              <DropdownMenuItem>Themes</DropdownMenuItem>
              <DropdownMenuItem>GitHub</DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Icon icon={Dot} size={14} />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
