import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { cn } from "@/lib/utils";

export function MainLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMenuClick = () => {
    const isDesktop = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(min-width: 1024px)").matches;
    if (isDesktop) {
      setSidebarCollapsed((v) => !v);
    } else {
      setMobileOpen(true);
    }
  };

  useEffect(() => {
    if (typeof document === "undefined") return;
    const body = document.body;
    if (mobileOpen) {
      const prev = body.style.overflow;
      body.style.overflow = "hidden";
      return () => { body.style.overflow = prev; };
    }
  }, [mobileOpen]);

  useEffect(() => {
    const API_BASE = "http://localhost:5000";
    const hexToHslStr = (hex: string) => {
      const s = String(hex || "").trim();
      const m = s.match(/^#?([a-f0-9]{6})$/i);
      if (!m) return "";
      const int = parseInt(m[1], 16);
      const r = (int >> 16) & 255;
      const g = (int >> 8) & 255;
      const b = int & 255;
      const r1 = r / 255, g1 = g / 255, b1 = b / 255;
      const max = Math.max(r1, g1, b1), min = Math.min(r1, g1, b1);
      let h = 0, s1 = 0; const l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s1 = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r1: h = (g1 - b1) / d + (g1 < b1 ? 6 : 0); break;
          case g1: h = (b1 - r1) / d + 2; break;
          case b1: h = (r1 - g1) / d + 4; break;
        }
        h /= 6;
      }
      const H = Math.round(h * 360);
      const S = Math.round(s1 * 100);
      const L = Math.round(l * 100);
      return `${H} ${S}% ${L}%`;
    };
    const KEY = "app_settings_v1";
    const applyFromObject = (s: any) => {
      const root = document.documentElement;
      if (s?.general?.primaryColor) {
        const h = hexToHslStr(s.general.primaryColor);
        if (h) root.style.setProperty("--primary", h);
      }
      if (s?.general?.accentColor) {
        const h = hexToHslStr(s.general.accentColor);
        if (h) root.style.setProperty("--accent", h);
      }
      if (s?.general?.secondaryColor) {
        const h = hexToHslStr(s.general.secondaryColor);
        if (h) root.style.setProperty("--secondary", h);
      }
      if (s?.general?.fontFamily) {
        document.body.style.fontFamily = s.general.fontFamily;
      }
      if (s?.general?.darkMode) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
      if (s?.general?.compactMode) {
        document.body.classList.add("compact");
      } else {
        document.body.classList.remove("compact");
      }
      if (s?.general?.faviconUrl) {
        const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]') || document.createElement("link");
        link.rel = "icon";
        link.href = s.general.faviconUrl;
        if (!link.parentNode) document.head.appendChild(link);
      }
    };

    const applyFromSummary = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/settings/public/summary`, { cache: "no-store" });
        if (!res.ok) return;
        const s = await res.json();
        applyFromObject(s);
      } catch {}
    };

    // initial apply
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) applyFromObject(JSON.parse(raw));
    } catch {}
    applyFromSummary();
    // live apply on settingsUpdated
    const onUpdate = () => {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) applyFromObject(JSON.parse(raw));
      } catch {}
      applyFromSummary();
    };
    window.addEventListener("settingsUpdated", onUpdate);
    return () => window.removeEventListener("settingsUpdated", onUpdate);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      
      <div
        className={cn(
          "flex flex-col transition-all duration-300 min-h-screen",
          sidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-64"
        )}
      >
        <TopNav onMenuClick={handleMenuClick} />
        <main className="flex-1 p-4 sm:p-5 lg:p-6 max-w-full overflow-x-hidden">
          <div className="w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
