import { API_V1_PREFIX, APP_NAME } from "@repova/shared";

export default function Home() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  const helloUrl = `${apiUrl}${API_V1_PREFIX}/hello`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 py-16 text-zinc-950">
      <section className="w-full max-w-3xl">
        <div className="mb-8 h-1 w-16 bg-sky-500" />
        <div className="space-y-5">
          <p className="text-sm font-semibold uppercase tracking-normal text-sky-700">
            {APP_NAME}
          </p>
          <h1 className="text-4xl font-semibold tracking-normal sm:text-6xl">
            Build full-stack TypeScript applications with confidence.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-zinc-600">
            A small Next.js app, Fastify API, shared package, and Prisma
            database package are wired together with pnpm workspaces.
          </p>
        </div>
        <div className="mt-10 grid gap-3 text-sm sm:grid-cols-2">
          <div className="border border-zinc-200 bg-white p-4">
            <div className="font-medium">Frontend</div>
            <div className="mt-1 text-zinc-600">http://localhost:3000</div>
          </div>
          <div className="border border-zinc-200 bg-white p-4">
            <div className="font-medium">Example API</div>
            <div className="mt-1 break-all text-zinc-600">GET {helloUrl}</div>
          </div>
        </div>
      </section>
    </main>
  );
}
