import Link from "next/link";
import type { Neighbours } from "@/lib/questions";

/** Previous and next question of the same kind. */
export default function QuestionNav({ previous, next }: Neighbours) {
  const link = "focus-ring glass block rounded-2xl px-4 py-3 text-sm hover:!border-violet/60";
  return (
    <nav aria-label="More questions" className="mt-10 grid gap-3 sm:grid-cols-2">
      {previous ? (
        <Link href={`/questions/${previous.slug}`} className={link}>
          <span className="block text-muted">Previous</span>
          <span className="font-semibold">{previous.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link href={`/questions/${next.slug}`} className={`${link} sm:text-right`}>
          <span className="block text-muted">Next</span>
          <span className="font-semibold">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
