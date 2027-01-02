import { Logo } from "@/components/app/logo";

/** For the pages outside the diary. They have no menu, because it leads nowhere yet. */
export default function AccountLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-card px-4 py-6 sm:px-8 sm:py-10">
      <Logo />
      <main
        id="content"
        className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 py-12"
      >
        {children}
      </main>
    </div>
  );
}
