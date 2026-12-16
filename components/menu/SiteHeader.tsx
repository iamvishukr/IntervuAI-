import Link from "next/link";
import AuthButton from "@/components/account/AuthButton";
import SiteMenu from "@/components/menu/SiteMenu";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";

/** The header on every page except the landing page and the mock interview, which have their own. */
export default function SiteHeader() {
  return (
    <header className="glass sticky top-0 z-40 rounded-none border-x-0 border-t-0">
      <div className="mx-auto flex max-w-[1760px] items-center justify-between gap-4 px-5 py-3">
        <div className="flex items-center gap-3">
          <SiteMenu />
          <Logo />
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link href="/prep" className="btn-primary hidden whitespace-nowrap !px-4 !py-2.5 sm:inline-flex">
            Start practicing
          </Link>
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
