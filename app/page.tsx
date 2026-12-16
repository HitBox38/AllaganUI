import { Button } from "@/registry/allagan/ui/button";
import { Checkbox } from "@/registry/allagan/ui/checkbox";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 p-8">
      <div className="text-center">
        <h1 className="font-heading text-4xl font-semibold tracking-tight text-primary">
          AllaganUI
        </h1>
        <p className="mt-2 max-w-md text-muted-foreground">
          A shadcn-based component library themed after the Final Fantasy XIV
          interface.
        </p>
      </div>

      <section className="w-full max-w-2xl rounded-xl border bg-card p-6 shadow-lg">
        <h2 className="mb-4 text-sm font-medium text-muted-foreground">
          Button
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Default</Button>
          <Button variant="gilded">Gilded</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>
      </section>

      <section className="w-full max-w-2xl rounded-xl border bg-card p-6 shadow-lg">
        <h2 className="mb-4 text-sm font-medium text-muted-foreground">
          Checkbox
        </h2>
        <div className="flex flex-col gap-0.5">
          <Checkbox
            id="disable-camera-pivot"
            label="Disable camera pivot."
          />
          <Checkbox
            id="maintain-camera-distance"
            label="Maintain camera distance."
            defaultChecked
          />
        </div>
      </section>
    </main>
  );
}
