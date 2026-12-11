import { context, split, Text, View, type TextProps, type ViewProps } from "nsh";
import { cn } from "../cn";

export type CardSize = "default" | "sm";

export interface CardProps extends ViewProps {
  size?: CardSize;
}
export interface CardHeaderProps extends ViewProps {}
export interface CardTitleProps extends TextProps {}
export interface CardDescriptionProps extends TextProps {}
export interface CardActionProps extends ViewProps {}
export interface CardContentProps extends ViewProps {}
export interface CardFooterProps extends ViewProps {}

const CardSizeContext = context<() => CardSize>(() => "default");

/** Neobrutalist card container with crisp 2px border and 4px hard offset shadow. */
export function Card(props: CardProps) {
  const [own, rest] = split(props, ["size", "class", "children"]);

  return (
    <CardSizeContext.Provider value={() => own.size ?? "default"}>
      <View
        {...rest}
        class={cn(
          "rounded-(--radius) flex flex-col shadow-[4px_4px_0_0_var(--border)] border-2 border-border bg-background text-foreground font-medium",
          (own.size ?? "default") === "sm" ? "gap-4 py-4" : "gap-6 py-6",
          own.class,
        )}
      >
        {own.children}
      </View>
    </CardSizeContext.Provider>
  );
}

/** Header section for `Card`. */
export function CardHeader(props: CardHeaderProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = CardSizeContext();

  return (
    <View
      {...rest}
      class={cn("grid grid-cols-[minmax(0,1fr)_auto] gap-1.5", size() === "sm" ? "px-4" : "px-6", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Bold heading text inside `CardHeader`. */
export function CardTitle(props: CardTitleProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("col-start-1 text-base font-bold leading-none text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Secondary description text inside `CardHeader`. */
export function CardDescription(props: CardDescriptionProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <Text
      {...rest}
      class={cn("col-start-1 text-sm font-medium text-foreground", own.class)}
    >
      {own.children}
    </Text>
  );
}

/** Top-right action slot inside `CardHeader`. */
export function CardAction(props: CardActionProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View {...rest} class={cn("col-start-2 row-[1_/_3] self-start justify-self-end", own.class)}>
      {own.children}
    </View>
  );
}

/** Body content container inside `Card`. */
export function CardContent(props: CardContentProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = CardSizeContext();

  return (
    <View
      {...rest}
      class={cn(size() === "sm" ? "px-4" : "px-6", own.class)}
    >
      {own.children}
    </View>
  );
}

/** Horizontal footer container inside `Card`. */
export function CardFooter(props: CardFooterProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const size = CardSizeContext();

  return (
    <View
      {...rest}
      class={cn(
        "flex flex-row flex-wrap items-center gap-3",
        size() === "sm" ? "px-4" : "px-6",
        own.class,
      )}
    >
      {own.children}
    </View>
  );
}
