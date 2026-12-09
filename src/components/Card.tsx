import { context, split, Text, View, type TextProps, type ViewProps } from "nsh";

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
        class={`rounded-(--radius-base) flex flex-col shadow-[4px_4px_0_0_#000000] border-2 border-border bg-background text-foreground font-medium ${(own.size ?? "default") === "sm" ? "gap-4 py-4" : "gap-6 py-6"} ${own.class ?? ""}`.trim()}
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
      class={`gap-1.5 ${size() === "sm" ? "px-4" : "px-6"} ${own.class ?? ""}`.trim()}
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
      class={`font-bold leading-none text-foreground ${own.class ?? ""}`.trim()}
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
      class={`text-sm font-medium text-foreground ${own.class ?? ""}`.trim()}
    >
      {own.children}
    </Text>
  );
}

/** Top-right action slot inside `CardHeader`. */
export function CardAction(props: CardActionProps) {
  const [own, rest] = split(props, ["class", "children"]);

  return (
    <View {...rest} class={`self-start ml-auto ${own.class ?? ""}`.trim()}>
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
      class={`gap-3 ${size() === "sm" ? "px-4" : "px-6"} ${own.class ?? ""}`.trim()}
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
      class={`flex flex-row flex-wrap items-center gap-3 ${size() === "sm" ? "px-4" : "px-6"} ${own.class ?? ""}`.trim()}
    >
      {own.children}
    </View>
  );
}
