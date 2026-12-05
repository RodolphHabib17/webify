import ApiStatus from "@/components/ApiStatus";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-zinc-50 px-6 py-16 font-sans dark:bg-black">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Webify
        </h1>

        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          Build. Customize. Launch.
        </p>
      </div>

      <ApiStatus />
    </main>
  );
}
