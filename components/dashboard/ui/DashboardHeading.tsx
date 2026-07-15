type DashboardHeadingProps = {
  eyebrow?: string;
  title: string;
  description: string;
};

export default function DashboardHeading({
  eyebrow,
  title,
  description,
}: DashboardHeadingProps) {
  return (
    <div className="space-y-4">

      {eyebrow && (
        <p
          className="
            text-sm
            font-semibold
            uppercase
            tracking-[0.3em]
            text-amber-600
          "
        >
          {eyebrow}
        </p>
      )}

      <h1
        className="
          text-5xl
          md:text-6xl

          font-black

          tracking-tight

          leading-none

          text-gray-900
        "
      >
        {title}
      </h1>

      <p
        className="
          max-w-2xl

          text-lg

          leading-8

          text-gray-600
        "
      >
        {description}
      </p>

    </div>
  );
}