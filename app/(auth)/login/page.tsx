import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <div
      className="
        min-h-screen
        flex
        items-center
        justify-center
        px-6
        py-16
        bg-muted/30
      "
    >
      <LoginForm />
    </div>
  );
}