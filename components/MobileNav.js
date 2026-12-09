"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Wraps the nav links: a menu button on phones, a normal row on larger screens.
export default function MobileNav({ children }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        className="menu-btn"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="main-nav"
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true">{open ? "✕" : "☰"}</span>
      </button>
      <nav id="main-nav" className={"links" + (open ? " open" : "")} onClick={(e) => e.target.closest("a") && setOpen(false)}>
        {children}
      </nav>
    </>
  );
}
