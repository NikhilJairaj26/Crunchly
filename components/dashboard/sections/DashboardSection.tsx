type DashboardSectionProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export default function DashboardSection({
  title,
  subtitle,
  children,
}: DashboardSectionProps) {
  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">
          {title}
        </h2>

        <p className="mt-2 text-gray-500">
          {subtitle}
        </p>
      </div>

      {children}
    </section>
  );
}