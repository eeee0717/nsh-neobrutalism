# nsh-neobrutalism

A Neobrutalism design system and UI component library porting `neobrutalism.dev` to Native Shell (NSH) across desktop and web targets (with mobile deferred post-v1.0 and terminal TUI out of scope).

## Language

**Palette**:
A light-only color scheme—either one of the 30 built-in monochromatic or duotone presets or a custom application-defined scheme—that defines the colors of a **Theme**.
_Avoid_: Color scheme, skin, preset

**Theme**:
The complete set of visual design tokens (colors, border radius, and shadow geometry) applied to an application.
_Avoid_: Palette, stylesheet

**Primitive**:
An unstyled or low-level behavioral building block supplied by the host NSH framework that a **Component** wraps.
_Avoid_: Base widget, host element, raw component

**Component**:
A Neobrutalism-styled UI widget exported by this library, composed from one or more **Primitives**.
_Avoid_: Control, widget, element

**Chrome Icon**:
A built-in structural icon rendered inside a **Component** by default to convey widget state or affordance (such as a close mark, disclosure chevron, or status glyph).
_Avoid_: Internal icon, built-in icon, indicator icon

**Content Icon**:
An application-supplied icon placed into a **Component** by its caller alongside user content (such as inside a button, alert, badge, or menu item).
_Avoid_: User icon, slot icon, custom icon

**Upstream Component**:
One of the 63 UI component files in `ekmas/neobrutalism-components` that defines the `v0.1`–`v1.0` evaluation universe for `nsh-neobrutalism`.
_Avoid_: Reference file, shadcn file, source widget

**Platform Tier**:
The target fidelity level for a **Component** on a given NSH runtime backend: Tier 1 (macOS, Web — active `v0.1`–`v1.0` scope with full visual and interaction parity), Tier 2 (iOS, Android — deferred post-`v1.0`), and Tier 3 (Terminal TUI — out of scope).
_Avoid_: Backend level, support level, target rank
