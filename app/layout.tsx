import type { Metadata, Viewport } from "next";
import "./globals.css";
import AccountProvider from "@/components/account/AccountProvider";
import MenuQuestionsProvider from "@/components/menu/MenuQuestions";
import Aurora from "@/components/ui/Aurora";
import { QUESTIONS, type QuestionKind } from "@/lib/questions";

export const metadata: Metadata = {
  title: "IntervuAI — Ace the interview before it happens",
  description:
    "AI mock interviews tailored to your resume and the job description. Streaming interviewer, voice answers, and an honest scorecard with stronger sample answers.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#080712" },
    { media: "(prefers-color-scheme: light)", color: "#F6F5FF" },
  ],
};

/** Sets the theme before first paint so there's no flash of the wrong colors. */
const themeScript = `(function(){try{var t=localStorage.getItem('intervuai-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','dark')}})();`;

const titles = (kind: QuestionKind) => QUESTIONS.filter((q) => q.kind === kind).map(({ slug, title }) => ({ slug, title }));
const MENU_LISTS = { lld: titles("lld"), hld: titles("hld") };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Aurora />
        <AccountProvider>
          <MenuQuestionsProvider lists={MENU_LISTS}>{children}</MenuQuestionsProvider>
        </AccountProvider>
      </body>
    </html>
  );
}
