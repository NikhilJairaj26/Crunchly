"use client";

type Props = {
  title: string;
  children: React.ReactNode;
};

export default function SearchSection({
  title,
  children,
}: Props) {
  return (
    <div>
      <div
        className="
          border-b
          border-dashed
          border-stone-300

          bg-stone-100

          px-5
          py-2

          text-[11px]
          font-bold
          uppercase
          tracking-[0.25em]
          text-stone-500
        "
      >
        {title}
      </div>

      {children}
    </div>
  );
}