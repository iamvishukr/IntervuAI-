/** Slow-moving blurred color fields behind every page. Pure CSS, no JS. */
export default function Aurora() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ opacity: "var(--aurora-opacity)" }}
    >
      <div className="absolute -left-[15%] -top-[20%] h-[60vmax] w-[60vmax] animate-aurora rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.55),transparent_62%)] blur-3xl" />
      <div
        className="absolute -right-[20%] top-[5%] h-[55vmax] w-[55vmax] animate-aurora rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.35),transparent_60%)] blur-3xl"
        style={{ animationDelay: "-7s" }}
      />
      <div
        className="absolute -bottom-[30%] left-[20%] h-[55vmax] w-[55vmax] animate-aurora rounded-full bg-[radial-gradient(circle,rgba(244,114,182,0.3),transparent_60%)] blur-3xl"
        style={{ animationDelay: "-14s" }}
      />
    </div>
  );
}
