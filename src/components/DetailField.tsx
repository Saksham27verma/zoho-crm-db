import { ReactNode } from "react";

export function DetailField({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-zinc-200 py-3 sm:flex-row sm:items-baseline sm:gap-4">
      <div className="text-sm font-medium text-zinc-600 sm:w-[44%]">
        {label}
      </div>
      <div className="min-w-0 text-sm text-zinc-900 sm:w-[56%]">
        {value ?? <span className="text-zinc-400">—</span>}
      </div>
    </div>
  );
}

