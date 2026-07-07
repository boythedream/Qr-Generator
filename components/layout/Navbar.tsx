"use client";

import { QrCode } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b bg-white/70 backdrop-blur-xl dark:bg-black/40">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <QrCode className="size-7 text-indigo-600" />

          <h1 className="text-xl font-bold">
            QR Generator
          </h1>
        </div>

       
      </div>
    </header>
  );
}