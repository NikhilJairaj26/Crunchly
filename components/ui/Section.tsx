import { ReactNode } from "react";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export default function Section({
  title,
  subtitle,
  children,
}: Props) {
  return (
    <section className="mb-10">
      <h2 className="text-3xl font-bold">
        {title}
      </h2>

      {subtitle && (
        <p className="text-gray-500 mt-1">
          {subtitle}
        </p>
      )}

      <div className="mt-6">
        {children}
      </div>
    </section>
  );
}