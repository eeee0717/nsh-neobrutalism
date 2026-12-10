import { host, signal, windowSize, type Size } from "nsh";

export function usePreviewViewport() {
  const initial = host.params.previewViewport;
  const viewport = signal<Size | undefined>(initial && typeof initial === "object" && !Array.isArray(initial)
    && typeof initial.width === "number" && typeof initial.height === "number"
    ? { width: initial.width, height: initial.height } : undefined);
  host.on<Size>("preview-viewport", viewport.set);
  return () => viewport() ?? windowSize();
}
