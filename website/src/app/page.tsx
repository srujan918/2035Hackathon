import { ChamberViewport } from "@/components/chamber/ChamberViewport";

export default function Home() {
  return (
    <main className="relative m-0 h-[100svh] w-full max-w-none overflow-x-clip overflow-y-clip bg-void p-0">
      <ChamberViewport />
    </main>
  );
}
