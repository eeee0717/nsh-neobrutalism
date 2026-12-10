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
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="https://www.neobrutalism.dev">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Icon icon={Dot} size={16} />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <DropdownMenu
            trigger={
              <Button variant="neutral">
                Components
                <Icon icon={ChevronDown} size={16} />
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
          <Icon icon={Dot} size={16} />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
