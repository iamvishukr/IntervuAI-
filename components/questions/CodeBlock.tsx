import CopyButton from "@/components/ui/CopyButton";

export default function CodeBlock({ name, code }: { name: string; code: string }) {
  return (
    <div className="mt-3 overflow-hidden rounded-xl border hairline bg-canvas/70">
      <div className="flex items-center justify-between border-b hairline px-4 py-1.5">
        <span className="font-mono text-xs text-muted">{name}</span>
        <CopyButton text={code} />
      </div>
      <pre tabIndex={0} aria-label={name} className="focus-ring nice-scroll max-h-[32rem] overflow-auto p-4 font-mono text-[13px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
