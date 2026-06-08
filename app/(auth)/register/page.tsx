import RegisterForm from "@/app/(auth)/register/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg">
        <RegisterForm />
      </div>
    </div>
  );
}