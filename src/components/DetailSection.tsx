import { ReactNode } from "react";

export function DetailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-zinc-200 bg-white">
      <div className="border-b border-zinc-200 px-4 py-3 sm:px-6">
        <h2 className="text-sm font-semibold tracking-wide text-zinc-900">
          {title}
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-x-10 px-4 sm:px-6 md:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

