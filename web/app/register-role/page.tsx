"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { useProgram } from "@/lib/context/ProgramProvider";
import { useRole } from "@/lib/hooks/useRole";
import { registerRole } from "@/lib/solana/instructions";
import { Traza } from "@/types/traza";
import {
  Leaf,
  Factory,
  Truck,
  ShoppingCart,
  Loader2,
  Link2,
  Clock,
  Sparkles,
} from "lucide-react";
import { LucideIcon } from "lucide-react";

type Role = Traza["types"][6]["type"]["variants"][number]["name"];

interface RoleOption {
  value: Role;
  label: string;
  icon: LucideIcon;
  description: string;
  capabilities: string[];
}

const ROLES: RoleOption[] = [
  {
    value: "producer",
    label: "Agricultor",
    icon: Leaf,
    description: "Cultiva aceitunas y crea lotes de materia prima",
    capabilities: ["Crear lotes", "Registrar cosechas", "Enviar a envasadora"],
  },
  {
    value: "factory",
    label: "Envasadora",
    icon: Factory,
    description: "Procesa, envasa y certifica aceitunas",
    capabilities: ["Recibir materia prima", "Registrar procesos", "Emitir certificados"],
  },
  {
    value: "retailer",
    label: "Distribuidor",
    icon: Truck,
    description: "Distribuye productos envasados a clientes",
    capabilities: ["Recibir productos", "Gestionar inventario", "Distribuir a clientes"],
  },
  {
    value: "consumer",
    label: "Cliente",
    icon: ShoppingCart,
    description: "Verifica la trazabilidad completa del producto",
    capabilities: ["Ver trazabilidad", "Verificar origen", "Consultar certificados"],
  },
];

export default function RegisterRolePage() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { program } = useProgram();
  const { hasPendingRequest, loading } = useRole();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (role: Role) => {
    if (!publicKey || !program) return;
    setIsSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      await registerRole(program, publicKey, role);
      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al registrar rol");
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 text-olive-500 animate-spin mx-auto mb-3" />
          <div className="text-sm text-olive-400">Cargando...</div>
        </div>
      </div>
    );
  }

  if (!publicKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="bg-white border border-cream-200 rounded-lg p-6 max-w-md text-center">
          <Link2 className="h-8 w-8 text-olive-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-olive-800 mb-1">Conecta tu Wallet</h2>
          <p className="text-olive-500 text-sm">
            Conecta tu wallet de Solana para registrarte en la cadena de trazabilidad.
          </p>
        </div>
      </div>
    );
  }

  if (hasPendingRequest) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 p-4">
        <div className="bg-white border border-cream-200 rounded-lg p-6 max-w-md text-center">
          <Clock className="h-8 w-8 text-gold-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-olive-800 mb-1">Solicitud Pendiente</h2>
          <p className="text-olive-500 text-sm mb-4">
            Tu solicitud de rol esta pendiente de aprobacion. La autoridad revisara y validara tu solicitud pronto.
          </p>
          <p className="text-xs text-olive-400">
            Podras acceder al panel una vez que tu rol sea aprobado.
          </p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 p-4">
        <div className="bg-white border border-cream-200 rounded-lg p-6 max-w-md text-center">
          <Sparkles className="h-8 w-8 text-gold-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-olive-800 mb-1">Solicitud Enviada</h2>
          <p className="text-olive-500 text-sm mb-4">
            Tu solicitud ha sido enviada correctamente. La autoridad la revisara pronto.
          </p>
          <p className="text-xs text-olive-400">
            Redirigiendo al panel...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <Leaf className="h-8 w-8 text-olive-500 mx-auto mb-3" />
          <h1 className="text-2xl font-semibold text-olive-800 mb-2">Elige tu Rol</h1>
          <p className="text-sm text-olive-500 max-w-2xl mx-auto">
            Selecciona tu posicion en la cadena de trazabilidad de aceitunas envasadas.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 max-w-2xl mx-auto text-sm">
            Error: {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.value}
                onClick={() => handleSubmit(role.value)}
                disabled={isSubmitting}
                className="bg-white border border-cream-200 rounded-lg p-5 hover:border-olive-300 transition disabled:opacity-50 disabled:cursor-not-allowed text-left w-full"
              >
                <Icon className="h-7 w-7 text-olive-500 mb-3" />
                <h3 className="text-base font-semibold text-olive-800 mb-1">{role.label}</h3>
                <p className="text-olive-500 text-sm mb-3">
                  {role.description}
                </p>
                <div className="border-t border-cream-200 pt-3 space-y-1">
                  {role.capabilities.map((cap, idx) => (
                    <p key={idx} className="text-xs text-olive-400">
                      &#10003; {cap}
                    </p>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-cream-200">
                  <p className="text-sm font-medium text-olive-600">
                    {isSubmitting ? "Enviando..." : "Seleccionar Rol"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-olive-50 border border-olive-100 rounded-lg p-8">
          <h2 className="text-lg font-semibold text-olive-800 mb-4 text-center">Cadena de Trazabilidad</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <Leaf className="h-7 w-7 mx-auto mb-2 text-olive-500" />
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Agricultor</h3>
              <p className="text-olive-500 text-xs">
                Cultiva y cosecha las aceitunas
              </p>
            </div>
            <div className="text-center">
              <Factory className="h-7 w-7 mx-auto mb-2 text-olive-500" />
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Envasadora</h3>
              <p className="text-olive-500 text-xs">
                Procesa, certifica y envasa
              </p>
            </div>
            <div className="text-center">
              <Truck className="h-7 w-7 mx-auto mb-2 text-olive-500" />
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Distribuidor</h3>
              <p className="text-olive-500 text-xs">
                Distribuye el producto final
              </p>
            </div>
            <div className="text-center">
              <ShoppingCart className="h-7 w-7 mx-auto mb-2 text-olive-500" />
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Cliente</h3>
              <p className="text-olive-500 text-xs">
                Verifica la trazabilidad
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
