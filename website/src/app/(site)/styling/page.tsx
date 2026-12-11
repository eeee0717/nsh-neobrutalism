import { NativePreview } from "@/components/app/native-preview"
import { StylingCustomizer } from "./styling-customizer"

export const metadata = {
  title: "Styling",
  description: "Customize the Neobrutalism palette, type and shadows for your NSH app.",
}

export default function StylingPage() {
  return (
    <main className="min-h-dvh bg-background bg-[linear-gradient(to_right,#80808033_1px,transparent_1px),linear-gradient(to_bottom,#80808033_1px,transparent_1px)] bg-[size:70px_70px] px-5 pt-[70px]">
      <div className="mx-auto max-w-[1300px] pt-16 pb-28">
        <header className="flex flex-col gap-8 text-center">
          <h1 className="text-2xl xl:text-3xl 2xl:text-4xl">Styling</h1>
          <p className="text-base md:text-lg xl:text-xl">Choose a color scheme with other styling options and copy the styling to your project.</p>
          <StylingCustomizer />
        </header>
        <div className="mt-[72px] grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="min-w-0">
            <NativePreview slug="styling" name="controls" title="Settings and controls" bare />
          </div>
          <div className="hidden min-w-0 lg:block">
            <NativePreview slug="styling" name="messages" title="Chat and activity" bare lazy />
          </div>
          <div className="order-first flex min-w-0 flex-col gap-5 sm:order-none">
            <NativePreview slug="styling" name="chart" title="Chart styling" bare />
            <div className="hidden min-w-0 sm:block">
              <NativePreview slug="styling" name="scroll" title="Scroll area styling" bare lazy />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
