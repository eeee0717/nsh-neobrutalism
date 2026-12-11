import { effect, keymap, split, Text, View, type JSX, type TextProps } from "nsh";
import {
  Command as BaseCommand,
  type CommandEntry,
  type CommandGroup,
  type CommandItem,
  type CommandProps as BaseCommandProps,
  type CommandRef,
} from "nsh/base";
import { Icon } from "nsh-icon";
import { Check, Search } from "nsh-icon-lucide";
import { cn } from "../cn";
import { createModalState } from "../internal/modal";
import { DISPLACEMENT_RESET_CLASSES } from "../internal/style";
import { Dialog, DialogContent } from "./Dialog";
import { Spinner } from "./Spinner";

export type { CommandEntry, CommandGroup, CommandItem, CommandRef };

export interface CommandProps extends BaseCommandProps {
  /** Override the default `Check` Chrome Icon shown on checked item rows. */
  checkIcon?: JSX.Element;
}

export interface CommandShortcutProps extends TextProps {}

export interface CommandDialogProps extends CommandProps {
  /** Controlled open state of the modal command palette. */
  open?: boolean;
  /** Initial open state for uncontrolled usage (defaults to `false`). */
  defaultOpen?: boolean;
  /** Called whenever the dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Optional keystroke binding (e.g. `"mod+k"`) that toggles the dialog open/closed. */
  shortcut?: string | null;
  /** Close the dialog automatically when an item is selected (defaults to `true`). */
  closeOnSelect?: boolean;
  /** Close when Escape is pressed outside a non-empty search query (defaults to `true`). */
  closeOnEscape?: boolean;
  /** Close when pressing the dimmed backdrop outside the dialog panel (defaults to `true`). */
  closeOnBackdropPress?: boolean;
  /** Whether to render the top-right `X` close button on `DialogContent` (defaults to `false`). */
  showCloseButton?: boolean;
  /** Optional Chrome Icon override for the close button when `showCloseButton` is `true`. */
  closeIcon?: JSX.Element;
  /** Accessible label for the close button when `showCloseButton` is `true`. */
  closeButtonAccessibilityLabel?: string;
  /** Optional testID for the close button when `showCloseButton` is `true`. */
  closeButtonTestID?: string;
  closeButtonClass?: string;
  /** Accessible modal title linked to `DialogContent` `accessibilityLabel` (defaults to `"Command Palette"`). */
  title?: string;
  /** Accessible modal description linked to `DialogContent` `accessibilityDescription` (defaults to `"Search for a command to run..."`). */
  description?: string;
  /** Optional testID for the inner `DialogContent` panel. */
  dialogTestID?: string;
  /** Optional testID for the modal backdrop overlay. */
  backdropTestID?: string;
  /** Optional extra Tailwind classes for the `DialogContent` panel. */
  dialogClass?: string;
  /** Optional extra Tailwind classes for the modal backdrop overlay. */
  backdropClass?: string;
  /** Optional callback fired when the outer `Dialog` receives a cancel attempt (Escape/backdrop). */
  onDialogCancel?: () => void;
}

const DEFAULT_COMMAND_CLASSES =
  "flex flex-col overflow-hidden border-2 border-border bg-background text-foreground";

const DEFAULT_SEARCH_BAR_CLASSES =
  "flex flex-row h-9 items-center gap-2 border-b-2 border-border px-3 text-foreground";

const DEFAULT_SEARCH_CLASSES =
  "flex-1 h-8 bg-transparent text-sm font-medium text-foreground";

const DEFAULT_LIST_CLASSES = "max-h-[300px] px-2 py-1";

const DEFAULT_ITEM_CLASSES =
  "group flex flex-row items-center justify-between gap-2 rounded-(--radius) border-2 border-transparent px-2 py-1.5 text-sm font-medium text-foreground focus:border-border focus:bg-primary focus:text-primary-foreground disabled:opacity-50";

const DEFAULT_GROUP_CLASSES =
  "px-2 py-1 text-base font-bold text-foreground";

const DEFAULT_SEPARATOR_CLASSES = "my-0.5 h-0.5 bg-border";

/** Right-aligned monospace shortcut hint rendered inside a `Command` item or footer. */
export function CommandShortcut(props: CommandShortcutProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn(
        "ms-auto text-xs tracking-widest text-foreground group-focus:text-primary-foreground",
        own.class,
      )}
    >
      {own.children}
    </Text>
  );
}

/**
 * Neobrutalist searchable command menu wrapping `nsh/base` `Command` with a `Search`
 * Chrome Icon prefix, `>= 4px` viewport clearance, checked indicators, and `CommandRef` forwarding.
 */
export function Command(props: CommandProps) {
  const [own, rest] = split(props, [
    "checkIcon",
    "loading",
    "searchBarClass",
    "searchClass",
    "listClass",
    "itemClass",
    "groupClass",
    "separatorClass",
    "searchPrefix",
    "searchSuffix",
    "renderItem",
    "empty",
    "class",
  ]);

  const defaultRenderItem = (entry: CommandEntry) => (
    <View class="flex flex-row items-center justify-between gap-2 flex-1">
      <Text class="flex-1 text-sm font-medium text-foreground group-focus:text-primary-foreground">
        {entry.label}
      </Text>
      <View class="flex flex-row items-center gap-2 shrink-0">
        {entry.checked ? (
          <View class="text-foreground group-focus:text-primary-foreground">
            {own.checkIcon !== undefined ? own.checkIcon : <Icon icon={Check} size={14} />}
          </View>
        ) : null}
        {entry.shortcutLabel ? (
          <CommandShortcut>{entry.shortcutLabel}</CommandShortcut>
        ) : null}
      </View>
    </View>
  );

  const defaultEmpty = () => (
    <View class="px-3 py-6 items-center justify-center">
      <Text class="text-sm font-medium text-foreground">
        No results found.
      </Text>
    </View>
  );

  return (
    <BaseCommand
      {...rest}
      loading={own.loading}
      class={cn(DEFAULT_COMMAND_CLASSES, own.class)}
      searchBarClass={cn(DEFAULT_SEARCH_BAR_CLASSES, own.searchBarClass)}
      searchClass={cn(DEFAULT_SEARCH_CLASSES, own.searchClass)}
      listClass={cn(DEFAULT_LIST_CLASSES, own.listClass)}
      itemClass={cn(DEFAULT_ITEM_CLASSES, own.itemClass)}
      groupClass={cn(DEFAULT_GROUP_CLASSES, own.groupClass)}
      separatorClass={cn(DEFAULT_SEPARATOR_CLASSES, own.separatorClass)}
      searchPrefix={
        own.searchPrefix !== undefined ? (
          own.searchPrefix
        ) : (
          <Icon icon={Search} size={16} class="shrink-0 text-foreground" />
        )
      }
      searchSuffix={
        own.searchSuffix !== undefined ? (
          own.searchSuffix
        ) : own.loading ? (
          <Spinner size="sm" class="shrink-0 text-foreground" />
        ) : undefined
      }
      renderItem={own.renderItem !== undefined ? own.renderItem : defaultRenderItem}
      empty={own.empty !== undefined ? own.empty : defaultEmpty()}
    />
  );
}

/**
 * Centered modal command palette composing `nsh-neobrutalism` `Dialog` and `Command`,
 * with `autoFocus`, optional keyboard `shortcut` toggle, and Escape/selection dismissal.
 */
export function CommandDialog(props: CommandDialogProps) {
  const [own, rest] = split(props, [
    "open",
    "defaultOpen",
    "onOpenChange",
    "shortcut",
    "closeOnSelect",
    "closeOnEscape",
    "closeOnBackdropPress",
    "showCloseButton",
    "closeIcon",
    "closeButtonAccessibilityLabel",
    "closeButtonTestID",
    "closeButtonClass",
    "title",
    "description",
    "dialogTestID",
    "backdropTestID",
    "dialogClass",
    "backdropClass",
    "onDialogCancel",
    "autoFocus",
    "accessibilityLabel",
    "searchBarClass",
    "itemClass",
    "groupClass",
    "separatorClass",
    "searchPrefix",
    "class",
    "onSelect",
    "onCancel",
  ]);

  const modal = createModalState({
    open: () => own.open,
    defaultOpen: own.defaultOpen,
    onOpenChange: own.onOpenChange,
  });

  effect(() => {
    const binding = own.shortcut;
    if (!binding) {
      return;
    }
    return keymap.bind(binding, () => {
      modal.setOpen(!modal.open());
    });
  });

  return (
    <Dialog open={modal.open()} onOpenChange={modal.setOpen}>
      <DialogContent
        testID={own.dialogTestID}
        backdropTestID={own.backdropTestID}
        backdropClass={own.backdropClass}
        showCloseButton={own.showCloseButton ?? false}
        closeIcon={own.closeIcon}
        closeButtonAccessibilityLabel={own.closeButtonAccessibilityLabel}
        closeButtonTestID={own.closeButtonTestID}
        closeButtonClass={cn(
          "top-4 end-4 size-4 border-0 bg-transparent",
          DISPLACEMENT_RESET_CLASSES,
          own.closeButtonClass,
        )}
        closeOnEscape={own.closeOnEscape ?? true}
        closeOnBackdropPress={own.closeOnBackdropPress ?? true}
        accessibilityLabel={own.title ?? "Command Palette"}
        accessibilityDescription={own.description ?? "Search for a command to run..."}
        onCancel={own.onDialogCancel}
        class={cn("p-0 rounded-none border-0 overflow-hidden", own.dialogClass)}
      >
        <Command
          {...rest}
          autoFocus={own.autoFocus ?? true}
          accessibilityLabel={own.accessibilityLabel ?? own.title ?? "Command Palette"}
          searchBarClass={cn(
            "h-12",
            own.showCloseButton ? "pe-12" : undefined,
            own.searchBarClass,
          )}
          searchPrefix={own.searchPrefix ?? <Icon icon={Search} size={20} class="shrink-0 text-foreground" />}
          itemClass={cn("py-3", own.itemClass)}
          groupClass={cn("py-2", own.groupClass)}
          separatorClass={cn("my-1", own.separatorClass)}
          class={cn("border-0 rounded-none shadow-none", own.class)}
          onSelect={(event) => {
            own.onSelect?.(event);
            if (own.closeOnSelect ?? true) {
              modal.setOpen(false);
            }
          }}
          onCancel={() => {
            own.onCancel?.();
            modal.setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
