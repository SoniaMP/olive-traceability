"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCachedRole } from "@/lib/context/RoleProvider";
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
  LayoutDashboard,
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
  const { role, hasPendingRequest, isAuthority, loading } = useCachedRole();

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
    if (isAuthority) return "Authority";
    if (!role) return "No Role";
    const labelMap: Record<string, string> = {
      producer: "Producer",
      factory: "Factory",
      retailer: "Retailer",
      consumer: "Consumer",
    };
    return labelMap[role] || role;
  };

  let navItems: NavItem[] = [];

  if (loading) {
    return (
      <aside className="w-60 bg-white border-r border-cream-200 shadow-sm min-h-screen flex flex-col">
        <div className="p-5 border-b border-cream-200">
          <Loader2 className="h-6 w-6 text-olive-500 animate-spin mb-2" />
          <div className="text-sm text-olive-500 font-semibold">Loading...</div>
        </div>
      </aside>
    );
  }

  if (!role && hasPendingRequest) {
    navItems = [
      {
        label: "Pending Request",
        href: "/register-role",
        badge: "pending",
        icon: Clock,
      },
    ];
  } else if (!role) {
    navItems = [];
  } else if (isAuthority) {
    navItems = [
      {
        label: "Dashboard",
        href: "/dashboard/authority/initialize",
        icon: LayoutDashboard,
      },
      {
        label: "Validate Roles",
        href: "/dashboard/authority/validate-roles",
        icon: CheckCircle,
      },
    ];
  } else if (role === "producer") {
    navItems = [
      {
        label: "Dashboard",
        href: "/dashboard/producer",
        icon: LayoutDashboard,
      },
      {
        label: "Create Batch",
        href: "/dashboard/producer/create-token",
        icon: Leaf,
      },
      {
        label: "My Batches",
        href: "/dashboard/producer/my-tokens",
        icon: Package,
      },
      {
        label: "Transfers",
        href: "/dashboard/producer/transfers",
        icon: ArrowLeftRight,
      },
    ];
  } else if (role === "factory") {
    navItems = [
      {
        label: "Dashboard",
        href: "/dashboard/factory",
        icon: LayoutDashboard,
      },
      {
        label: "Create Product",
        href: "/dashboard/factory/create-token",
        icon: Settings,
      },
      {
        label: "My Products",
        href: "/dashboard/factory/my-tokens",
        icon: Factory,
      },
      {
        label: "Processes",
        href: "/dashboard/factory/processes",
        icon: ClipboardList,
      },
      {
        label: "Certificates",
        href: "/dashboard/factory/certificates",
        icon: Award,
      },
      {
        label: "Transfers",
        href: "/dashboard/factory/transfers",
        icon: ArrowLeftRight,
      },
    ];
  } else if (role === "retailer") {
    navItems = [
      {
        label: "Dashboard",
        href: "/dashboard/retailer",
        icon: LayoutDashboard,
      },
      {
        label: "My Inventory",
        href: "/dashboard/retailer/my-tokens",
        icon: Package,
      },
      {
        label: "Transfers",
        href: "/dashboard/retailer/transfers",
        icon: ArrowLeftRight,
      },
    ];
  } else if (role === "consumer") {
    navItems = [
      {
        label: "Dashboard",
        href: "/dashboard/consumer",
        icon: LayoutDashboard,
      },
      {
        label: "My Products",
        href: "/dashboard/consumer/my-tokens",
        icon: ShoppingCart,
      },
      {
        label: "Transfers",
        href: "/dashboard/consumer/transfers",
        icon: ArrowLeftRight,
      },
    ];
  }

  const RoleIcon = getRoleIcon(role);

  return (
    <aside className="w-60 bg-white border-r border-cream-200 shadow-sm min-h-screen flex flex-col">
      <div className="px-5 pt-5 pb-4 flex items-center gap-3 border-b border-cream-200">
        <div className="bg-olive-100 rounded-lg p-2">
          <RoleIcon className="h-5 w-5 text-olive-600" />
        </div>
        <h2 className="text-base font-semibold text-olive-800">
          {getRoleLabel(role)}
        </h2>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all duration-200 text-sm relative",
                pathname === item.href
                  ? "bg-olive-50 text-olive-700 shadow-sm border-l-3 border-olive-500 pl-2.5"
                  : "text-olive-500 hover:bg-cream-50 hover:text-olive-700",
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
            v1.0 - Packaged Olives
          </p>
        </div>
      )}
    </aside>
  );
}
