import { Image, split, Text, View, type ImageProps, type JSX, type ViewProps } from "nsh";
import { cn } from "../cn";

export interface ImageCardProps extends Omit<ViewProps, "children"> {
  /** Image URL string (upstream-compatible alias for `src`). */
  imageUrl?: string;
  /** Image source aligned with NSH `ImageProps["src"]`. */
  src?: ImageProps["src"];
  /** Caption text or custom element rendered in the bottom strip. */
  caption: string | JSX.Element;
  /** Accessible image description; falls back to string `caption` when omitted. */
  alt?: string;
  /** Additional Tailwind classes forwarded to the inner `Image`. */
  imageClass?: string;
  /** Additional Tailwind classes forwarded to the caption strip container. */
  captionClass?: string;
}

/** Neobrutalist media card with clipped `aspect-[4/3]` image, bordered caption strip, and `4px` offset shadow. */
export function ImageCard(props: ImageCardProps) {
  const [own, rest] = split(props, [
    "imageUrl",
    "src",
    "caption",
    "alt",
    "imageClass",
    "captionClass",
    "accessibilityLabel",
    "class",
  ]);

  const resolvedSrc = own.src ?? own.imageUrl;
  const derivedLabel = own.alt ?? (typeof own.caption === "string" ? own.caption : undefined);
  const containerLabel = own.accessibilityLabel ?? derivedLabel;

  return (
    <View
      {...rest}
      accessibilityLabel={containerLabel}
      class={cn(
        "w-[250px] max-w-full overflow-hidden rounded-(--radius) border-2 border-border bg-primary text-primary-foreground shadow-[4px_4px_0_0_var(--border)]",
        own.class,
      )}
    >
      <Image
        src={resolvedSrc}
        accessibilityLabel={derivedLabel}
        accessible={derivedLabel !== undefined}
        class={cn("w-full aspect-[4/3] object-cover", own.imageClass)}
      />
      <View class={cn("border-t-2 border-border p-4", own.captionClass)}>
        {typeof own.caption === "string" ? (
          <Text class="text-sm font-medium text-primary-foreground">{own.caption}</Text>
        ) : (
          own.caption
        )}
      </View>
    </View>
  );
}
