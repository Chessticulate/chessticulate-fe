import LoginSignup from "@/components/LoginSignup";
import SiteHeader from "@/components/layout/SiteHeader";

export default function Login() {
  return (
    <>
      <SiteHeader />
      <main className="flex justify-center px-4 py-10 sm:py-16">
        <LoginSignup />
      </main>
    </>
  );
}
