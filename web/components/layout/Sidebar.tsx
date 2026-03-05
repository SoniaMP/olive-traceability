"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRole } from "@/lib/hooks/useRole";
import clsx from "clsx";
import {
  Leaf,
  Factory,
  Truck,
  ShoppingCart,
  Shield,
  ClipboardList,
  Clock,
  Package,
  ArrowLeftRight,
  Rocket,
  CheckCircle,
  Settings,
  Award,
  Loader2,
  User,
} from "lucide-react";
import { LucideIcon } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  badge?: string;
  icon: LucideIcon;
}

export function Sidebar() {
  const pathname = usePathname();
  const { role, hasPendingRequest, isAuthority, loading } = useRole();

  const getRoleIcon = (role: string | null) => {
    if (isAuthority) return Shield;
    if (!role) return hasPendingRequest ? ClipboardList : User;
    const iconMap: Record<string, LucideIcon> = {
      producer: Leaf,
      factory: Factory,
      retailer: Truck,
      consumer: ShoppingCart,
    };
    return iconMap[role] || User;
  };

  const getRoleLabel = (role: string | null) => {
    if (isAuthority) return "Autoridad";
    if (!role) return "Sin Rol";
    const labelMap: Record<string, string> = {
      producer: "Agricultor",
      factory: "Envasadora",
      retailer: "Distribuidor",
      consumer: "Cliente",
    };
    return labelMap[role] || role;
  };

  let navItems: NavItem[] = [];

  if (loading) {
    return (
      <aside className="w-60 bg-white/80 border-r border-cream-200 min-h-screen flex flex-col">
        <div className="p-5 border-b border-cream-200">
          <Loader2 className="h-6 w-6 text-olive-500 animate-spin mb-2" />
          <div className="text-sm text-olive-500 font-semibold">Cargando...</div>
        </div>
      </aside>
    );
  }

  if (!role && hasPendingRequest) {
    navItems = [
      { label: "Solicitud Pendiente", href: "/register-role", badge: "pending", icon: Clock },
    ];
  } else if (!role) {
    navItems = [];
  } else if (isAuthority) {
    navItems = [
      { label: "Inicializar", href: "/dashboard/authority/initialize", icon: Rocket },
      { label: "Validar Roles", href: "/dashboard/authority/validate-roles", icon: CheckCircle },
    ];
  } else if (role === "producer") {
    navItems = [
      { label: "Crear Lote", href: "/dashboard/producer/create-token", icon: Leaf },
      { label: "Mis Lotes", href: "/dashboard/producer/my-tokens", icon: Package },
      { label: "Transferencias", href: "/dashboard/producer/transfers", icon: ArrowLeftRight },
    ];
  } else if (role === "factory") {
    navItems = [
      { label: "Crear Producto", href: "/dashboard/factory/create-token", icon: Settings },
      { label: "Mis Productos", href: "/dashboard/factory/my-tokens", icon: Factory },
      { label: "Procesos", href: "/dashboard/factory/processes", icon: ClipboardList },
      { label: "Certificados", href: "/dashboard/factory/certificates", icon: Award },
      { label: "Transferencias", href: "/dashboard/factory/transfers", icon: ArrowLeftRight },
    ];
  } else if (role === "retailer") {
    navItems = [
      { label: "Mi Inventario", href: "/dashboard/retailer/my-tokens", icon: Package },
      { label: "Transferencias", href: "/dashboard/retailer/transfers", icon: ArrowLeftRight },
    ];
  } else if (role === "consumer") {
    navItems = [
      { label: "Mis Productos", href: "/dashboard/consumer/my-tokens", icon: ShoppingCart },
      { label: "Transferencias", href: "/dashboard/consumer/transfers", icon: ArrowLeftRight },
    ];
  }

  const RoleIcon = getRoleIcon(role);

  return (
    <aside className="w-60 bg-white/80 border-r border-cream-200 min-h-screen flex flex-col">
      <div className="p-5 border-b border-cream-200 bg-olive-50">
        <RoleIcon className="h-8 w-8 mb-2 text-olive-500" />
        <h2 className="text-lg font-semibold text-olive-800 mb-0.5">{getRoleLabel(role)}</h2>
        <p className="text-xs text-olive-400">Trazabilidad Aceitunas</p>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition text-sm",
                pathname === item.href
                  ? "bg-olive-100 text-olive-700"
                  : "text-olive-600 hover:bg-cream-100 hover:text-olive-800"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="flex-1">{item.label}</span>
              {item.badge === "pending" && (
                <span className="px-2 py-0.5 bg-gold-100 text-gold-600 text-xs rounded-full">
                  <Clock className="h-3 w-3" />
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {role && (
        <div className="p-3 border-t border-cream-200">
          <p className="text-xs text-olive-400 text-center">
            v1.0 - Aceitunas Envasadas
          </p>
        </div>
      )}
    </aside>
  );
}
