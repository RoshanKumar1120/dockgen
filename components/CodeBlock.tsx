import * as React from "react";

export function CodeBlock({ code, label = "" }: { code: string; label?: string }) {
  return (
    <div className="w-full">
      {label ? <div className="mb-1 text-sm text-neutral-600 dark:text-neutral-400">{label}</div> : null}
      <pre className="w-full overflow-x-auto rounded-md bg-neutral-950 p-4 text-neutral-100 text-sm">
        <code>{code}</code>
      </pre>
    </div>
  );
}
