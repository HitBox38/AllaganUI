import { AetheryteLoadingScreen } from "@/app/_components/aetheryte/loading-screen"

export default function AetheryteLoading() {
  return (
    <main
      id="content"
      tabIndex={-1}
      data-night=""
      className="-mt-16 outline-none"
    >
      <section
        aria-label="Loading Aetheryte"
        className="relative isolate flex min-h-[max(100svh,40rem)] flex-col overflow-clip pt-16"
      >
        <AetheryteLoadingScreen
          progress={null}
          stage="Attuning to Aetheryte…"
        />
      </section>
    </main>
  )
}
