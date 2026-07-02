type Props = {
  children: React.ReactNode;
};

export default function DashboardContainer({
  children,
}: Props) {
  return (
    <div
        className="
        relative

        mx-auto

        w-full

        max-w-[1500px]

        px-5

        sm:px-8

        lg:px-10

        xl:px-14

        2xl:px-20

        pt-10

        pb-24
        "
    >
      {children}
    </div>
  );
}