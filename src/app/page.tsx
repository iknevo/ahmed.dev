import { AsciiArt } from "@/components/ascii-art";
import { LinksMenu } from "@/components/links-menu";
import { KeyHints } from "@/components/page-header";

export default function Home() {
  return (
    <>
      <AsciiArt />

      <main className="mt-5 mb-8 flex w-3/4 max-w-3xl flex-col items-center gap-8 lg:w-1/2">
        <p className="bg-mode-color text-background p-3 text-center text-xl lg:text-3xl">
          software engineer
        </p>

        <LinksMenu />

        <KeyHints hints={["j/k move", "enter open"]} className="self-start" />
      </main>
    </>
  );
}
