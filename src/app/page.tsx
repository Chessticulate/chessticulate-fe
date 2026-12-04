"use client";

import { useState } from "react";
import Dashboard from "@/components/Dashboard";
import SiteHeader from "@/components/layout/SiteHeader";
import { NavTab } from "@/types";

export default function Page() {
  const [activeTab, setActiveTab] = useState<NavTab>("home");

  return (
    <>
      <SiteHeader nav={{ activeTab, setActiveTab }} />
      <main className="flex justify-center">
        <div className="w-full">
          <Dashboard activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>
      </main>
    </>
  );
}
