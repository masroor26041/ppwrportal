import { Upload, Download, type LucideIcon } from "lucide-react";

export const navItems: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/import", label: "Import", icon: Upload },
  { href: "/exports", label: "Audit-Export", icon: Download },
];
