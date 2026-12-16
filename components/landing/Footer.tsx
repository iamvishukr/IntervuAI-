import Logo from "@/components/ui/Logo";

export default function Footer() {
  return (
    <footer className="border-t hairline py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-sm text-muted sm:flex-row">
        <Logo />
        <p>Your resume and interview answers aren&rsquo;t stored. Built by Vishal with Next.js and Gemini.</p>
      </div>
    </footer>
  );
}
