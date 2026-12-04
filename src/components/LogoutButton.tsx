"use client";

import { useRouter } from "next/navigation";
import { deleteCookie } from "cookies-next";
import PixelButton from "@/components/ui/PixelButton";

export default function LogoutButton({ block = false }: { block?: boolean }) {
  const router = useRouter();

  const handleLogout = async () => {
    deleteCookie("token");
    router.push("/");
    location.reload();
  };

  return (
    <PixelButton variant="ghost" size="sm" block={block} onClick={handleLogout}>
      Log out
    </PixelButton>
  );
}
