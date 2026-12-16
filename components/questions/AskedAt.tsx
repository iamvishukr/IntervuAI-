import { COMPANIES, type AskedAt as Asked } from "@/lib/questions";

export default function AskedAt({ asked }: { asked: Asked[] }) {
  return (
    <p className="text-sm text-muted">
      Reported at{" "}
      {asked.map((a, i) => (
        <span key={a.company}>
          {i > 0 && (i === asked.length - 1 ? " and " : ", ")}
          <a
            href={a.source}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring rounded font-medium text-ink underline decoration-violet/60 underline-offset-4 hover:decoration-violet"
          >
            {COMPANIES[a.company]}
          </a>
        </span>
      ))}
    </p>
  );
}
