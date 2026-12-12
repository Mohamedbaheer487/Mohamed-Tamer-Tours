import { siteConfig } from "@/config/site";

/**
 * Temporary placeholder. The real homepage will be built
 * once the website concept, content and design are provided.
 */
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {siteConfig.name}
      </h1>
      <p className="mt-3 text-sm text-foreground/60 sm:text-base">
        Project setup complete. Content coming soon.
      </p>
    </main>
  );
}
