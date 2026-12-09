import { effect, keymap, signal, split, Text, View, type JSX, type TextProps } from "nsh";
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
  "flex flex-col overflow-hidden rounded-(--radius) border-2 border-border bg-primary text-primary-foreground shadow-[4px_4px_0_0_var(--border)]";

const DEFAULT_SEARCH_BAR_CLASSES =
  "flex flex-row items-center gap-2 border-b-2 border-border bg-secondary px-3 py-2 text-foreground";

const DEFAULT_SEARCH_CLASSES =
  "flex-1 h-8 bg-transparent text-sm font-medium text-foreground";

// Reserve >= 4px inner clearance (p-1.5 = 6px) so focused item borders/rings never clip inside the scroll viewport.
const DEFAULT_LIST_CLASSES = "max-h-72 p-1.5 gap-0.5";

const DEFAULT_ITEM_CLASSES =
  "group flex flex-row items-center justify-between gap-2 rounded-(--radius) border-2 border-transparent px-2.5 py-2 text-sm font-medium text-primary-foreground focus:border-border focus:bg-secondary focus:text-foreground hover:border-border focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 checked:font-bold disabled:opacity-50";

const DEFAULT_GROUP_CLASSES =
  "px-2.5 py-1.5 text-xs font-bold text-primary-foreground opacity-75";

const DEFAULT_SEPARATOR_CLASSES = "my-1 h-0.5 bg-border";

/** Right-aligned monospace shortcut hint rendered inside a `Command` item or footer. */
export function CommandShortcut(props: CommandShortcutProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn(
        "ms-auto text-xs font-mono tracking-widest text-primary-foreground opacity-80 group-focus:text-foreground",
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
      <Text class="flex-1 text-sm font-medium text-primary-foreground group-focus:text-foreground">
        {entry.label}
      </Text>
      <View class="flex flex-row items-center gap-2 shrink-0">
        {entry.checked ? (
          <View class="text-primary-foreground group-focus:text-foreground">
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
      <Text class="text-sm font-medium text-primary-foreground opacity-75">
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
          <Icon icon={Search} size={16} class="shrink-0 text-foreground opacity-75" />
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
    "class",
    "onSelect",
    "onCancel",
  ]);

  const internalOpen = signal<boolean>(own.defaultOpen ?? false);
  const isOpen = () => (own.open !== undefined ? own.open : internalOpen());
  const setOpen = (next: boolean) => {
    if (next === isOpen()) {
      return;
    }
    if (own.open === undefined) {
      internalOpen.set(next);
    }
    own.onOpenChange?.(next);
  };

  effect(() => {
    const binding = own.shortcut;
    if (!binding) {
      return;
    }
    return keymap.bind(binding, () => {
      setOpen(!isOpen());
    });
  });

  return (
    <Dialog open={isOpen()} onOpenChange={setOpen}>
      <DialogContent
        testID={own.dialogTestID}
        backdropTestID={own.backdropTestID}
        backdropClass={own.backdropClass}
        showCloseButton={own.showCloseButton ?? false}
        closeIcon={own.closeIcon}
        closeButtonAccessibilityLabel={own.closeButtonAccessibilityLabel}
        closeButtonTestID={own.closeButtonTestID}
        closeOnEscape={own.closeOnEscape ?? true}
        closeOnBackdropPress={own.closeOnBackdropPress ?? true}
        accessibilityLabel={own.title ?? "Command Palette"}
        accessibilityDescription={own.description ?? "Search for a command to run..."}
        onCancel={own.onDialogCancel}
        class={cn("p-0 overflow-hidden", own.dialogClass)}
      >
        <Command
          {...rest}
          autoFocus={own.autoFocus ?? true}
          accessibilityLabel={own.accessibilityLabel ?? own.title ?? "Command Palette"}
          searchBarClass={cn(
            own.showCloseButton ? "pe-12" : undefined,
            own.searchBarClass,
          )}
          class={cn("border-0 rounded-none shadow-none", own.class)}
          onSelect={(event) => {
            own.onSelect?.(event);
            if (own.closeOnSelect ?? true) {
              setOpen(false);
            }
          }}
          onCancel={() => {
            own.onCancel?.();
            setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
