import MobileNav from "./MobileNav";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-md mx-auto relative bg-background shadow-2xl border-x">
      <main className="flex-1 overflow-y-auto pb-16 no-scrollbar">
        {children}
      </main>
      <MobileNav />
    </div>
  );
}