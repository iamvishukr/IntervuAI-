import { ROLES } from "./content";

export default function RoleMarquee() {
  return (
    <section className="border-y hairline py-5" aria-label="Roles people practice for">
      <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <div className="flex w-max animate-marquee gap-3">
          {[...ROLES, ...ROLES].map((r, i) => (
            <span key={i} className="chip whitespace-nowrap !px-4 !py-1.5 text-sm text-muted">
              {r}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
