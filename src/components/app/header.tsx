import { Cpu } from "lucide-react";
import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Cpu className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-xl font-semibold tracking-tight">
            Signn.co
          </h1>
        </Link>
      </div>
    </header>
  );
}
