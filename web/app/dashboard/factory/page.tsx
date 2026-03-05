"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRole } from "@/lib/hooks/useRole";
import { useTokenBalances } from "@/lib/hooks/useTokenBalances";
import { Loader2, Link2, Factory, Mail, ClipboardList, Award, Settings, Package } from "lucide-react";

export default function FactoryDashboard() {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { role, loading: roleLoading } = useRole();
  const { balances, loading: balancesLoading } = useTokenBalances(publicKey!);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!roleLoading && role && role !== "factory") {
      router.push("/dashboard");
    }
  }, [role, roleLoading, router]);

  if (!isClient || roleLoading || balancesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 text-olive-500 animate-spin mx-auto mb-3" />
          <p className="text-sm text-olive-400">Cargando tu panel...</p>
        </div>
      </div>
    );
  }

  if (!publicKey) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Link2 className="h-8 w-8 text-olive-500 mx-auto mb-3" />
          <p className="text-sm text-olive-400">Conecta tu wallet</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-olive-50 border-b border-cream-200 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <Factory className="h-8 w-8 mb-2 text-olive-500" />
          <h1 className="text-2xl font-semibold text-olive-800 mb-1">Panel Envasadora</h1>
          <p className="text-sm text-olive-500 max-w-2xl">
            Recibe materia prima, registra procesos industriales, emite certificados y distribuye producto final.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-10">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">Resumen</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-cream-200 rounded-lg p-4 hover:border-olive-300 transition">
              <p className="text-xs text-olive-400 mb-1">Productos</p>
              <p className="text-2xl font-semibold text-olive-800">{balances.length}</p>
              <p className="text-xs text-olive-400 mt-1">Tokens procesados</p>
            </div>
            <div className="bg-white border border-cream-200 rounded-lg p-4 hover:border-olive-300 transition">
              <p className="text-xs text-olive-400 mb-1">Capacidad</p>
              <p className="text-2xl font-semibold text-olive-800">&infin;</p>
              <p className="text-xs text-olive-400 mt-1">Procesamiento ilimitado</p>
            </div>
            <div className="bg-white border border-cream-200 rounded-lg p-4 hover:border-olive-300 transition">
              <p className="text-xs text-olive-400 mb-1">Estado</p>
              <p className="text-2xl font-semibold text-olive-800">&#10003;</p>
              <p className="text-xs text-olive-400 mt-1">Conectado y verificado</p>
            </div>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">Acciones Rapidas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              onClick={() => router.push("/dashboard/factory/transfers")}
              className="bg-white border border-cream-200 rounded-lg p-5 hover:border-olive-300 transition text-left w-full group"
            >
              <Mail className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Recibir Materia Prima</h3>
              <p className="text-olive-500 text-sm mb-2">Acepta lotes de aceitunas del agricultor.</p>
              <p className="text-xs font-medium text-olive-600">Ver Transferencias &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/dashboard/factory/processes")}
              className="bg-white border border-cream-200 rounded-lg p-5 hover:border-olive-300 transition text-left w-full group"
            >
              <ClipboardList className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Registrar Procesos</h3>
              <p className="text-olive-500 text-sm mb-2">Recepcion, seleccion, lavado, curado, envasado...</p>
              <p className="text-xs font-medium text-olive-600">Ir a Procesos &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/dashboard/factory/certificates")}
              className="bg-white border border-cream-200 rounded-lg p-5 hover:border-olive-300 transition text-left w-full group"
            >
              <Award className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Certificados</h3>
              <p className="text-olive-500 text-sm mb-2">Emite certificados: Organico, DOP, ISO, Calidad.</p>
              <p className="text-xs font-medium text-olive-600">Ir a Certificados &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/dashboard/factory/create-token")}
              className="bg-white border border-cream-200 rounded-lg p-5 hover:border-olive-300 transition text-left w-full group"
            >
              <Settings className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Crear Producto Final</h3>
              <p className="text-olive-500 text-sm mb-2">Crea un nuevo token de producto envasado.</p>
              <p className="text-xs font-medium text-olive-600">Crear Producto &rarr;</p>
            </button>

            <button
              onClick={() => router.push("/dashboard/factory/my-tokens")}
              className="bg-white border border-cream-200 rounded-lg p-5 hover:border-olive-300 transition text-left w-full group"
            >
              <Package className="h-7 w-7 text-olive-500 mb-2 group-hover:scale-105 transition" />
              <h3 className="text-base font-semibold text-olive-800 mb-1">Mi Inventario</h3>
              <p className="text-olive-500 text-sm mb-2">Ver todos tus productos procesados.</p>
              <p className="text-xs font-medium text-olive-600">Ver Inventario ({balances.length}) &rarr;</p>
            </button>
          </div>
        </div>

        <div className="bg-olive-50 border border-olive-100 rounded-lg p-8">
          <h2 className="text-lg font-semibold text-olive-800 mb-4">Flujo de Trabajo</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">1</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Recibir</h3>
              <p className="text-olive-500 text-xs">Acepta lotes de aceitunas del agricultor.</p>
            </div>
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">2</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Procesar</h3>
              <p className="text-olive-500 text-xs">Registra cada etapa del proceso industrial.</p>
            </div>
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">3</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Certificar</h3>
              <p className="text-olive-500 text-xs">Emite certificados de calidad y origen.</p>
            </div>
            <div>
              <div className="bg-olive-200 text-olive-800 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm mb-2">4</div>
              <h3 className="text-sm font-semibold text-olive-800 mb-1">Distribuir</h3>
              <p className="text-olive-500 text-xs">Envia el producto final al distribuidor.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
