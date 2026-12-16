import Link from "next/link";

import { Logo } from "@/components/shell/logo";
import { MadeBy } from "@/components/shell/made-by";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" aria-label="CrunchLy home" className="self-start">
          <Logo />
        </Link>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">{children}</main>
        <MadeBy />
      </div>
      <aside className="relative hidden overflow-hidden bg-basil lg:block" aria-hidden>
        <div className="absolute inset-0 flex flex-col justify-end p-14 text-[#f4f1c9]">
          <p className="display text-[5.5rem] leading-[0.9]">
            Somebody
            <br />
            wants your
            <br />
            dal recipe.
          </p>
        </div>
        <span className="absolute -top-24 -right-24 size-[28rem] rounded-full border-[28px] border-[#f4f1c9]/15" />
        <span className="absolute top-40 right-40 size-40 rounded-full bg-saffron" />
      </aside>
    </div>
  );
}
