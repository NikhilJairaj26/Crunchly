import AppBackground from "./AppBackground";

type Props = {
  children: React.ReactNode;
};

export default function AppShell({
  children,
}: Props) {
  return (
    <>
      <AppBackground />

      <div
        className="
          relative
          min-h-screen
          isolate
          flex
          flex-col
        "
      >
        {children}
      </div>
    </>
  );
}