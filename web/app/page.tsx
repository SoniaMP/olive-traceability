"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRole } from "@/lib/hooks/useRole";
import { formatRole } from "@/lib/utils/format";
import {
  Leaf,
  Factory,
  Truck,
  ShoppingCart,
  ArrowRight,
  Shield,
  ClipboardList,
  Zap,
} from "lucide-react";

const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((mod) => mod.WalletMultiButton),
  { ssr: false }
);

export default function Home() {
  const { publicKey } = useWallet();
  const { role } = useRole();

  return (
    <div className="min-h-screen bg-cream-50">
      <header className="bg-white/90 border-b border-cream-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold text-olive-800">
              <Leaf className="inline h-6 w-6 mr-2 text-olive-500" />
              Trazabilidad Aceitunas
            </h1>
            <p className="text-sm text-olive-400 mt-0.5">Trazabilidad de aceitunas envasadas en Solana</p>
          </div>
          <WalletMultiButton />
        </div>
      </header>

      <main>
        <section className="bg-olive-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Leaf className="h-12 w-12 mx-auto mb-6 text-olive-500" />
            <h2 className="text-4xl md:text-5xl font-bold text-olive-800 mb-4 leading-tight">
              Trazabilidad de<br />Aceitunas Envasadas
            </h2>
            <p className="text-lg text-olive-500 max-w-2xl mx-auto mb-10 leading-relaxed">
              Sistema de trazabilidad descentralizado en Solana para aceitunas envasadas.
              Sigue el producto desde el olivar hasta tu mesa con total transparencia.
            </p>

            {publicKey ? (
              <Link
                href="/dashboard"
                className="inline-block bg-olive-600 text-white font-medium py-3 px-10 rounded-lg hover:bg-olive-700 transition text-base"
              >
                Ir al Panel {role && `(${formatRole(role)})`}
              </Link>
            ) : (
              <p className="text-olive-400 text-base">Conecta tu wallet para empezar</p>
            )}
          </div>
        </section>

        <section className="bg-white py-14 px-4 sm:px-6 lg:px-8 overflow-x-auto">
          <div className="max-w-full mx-auto">
            <h3 className="text-2xl font-semibold text-olive-800 mb-10 text-center">Cadena de Trazabilidad</h3>
            <div className="flex gap-4 items-center justify-center min-w-max md:min-w-full px-4">
              <div className="bg-white border border-cream-200 rounded-lg p-5 hover:border-olive-300 transition w-56 flex-shrink-0">
                <Leaf className="h-8 w-8 text-olive-500 mx-auto mb-2" />
                <h4 className="text-lg font-semibold text-olive-800 mb-1 text-center">Agricultor</h4>
                <p className="text-olive-500 text-center text-sm">
                  Cultiva y cosecha las aceitunas
                </p>
                <div className="mt-3 pt-3 border-t border-cream-200 space-y-1">
                  <p className="text-xs text-olive-400">&#10003; Crear lotes</p>
                  <p className="text-xs text-olive-400">&#10003; Registrar cosechas</p>
                  <p className="text-xs text-olive-400">&#10003; Enviar a envasadora</p>
                </div>
              </div>

              <ArrowRight className="h-6 w-6 text-olive-300 flex-shrink-0" />

              <div className="bg-white border border-cream-200 rounded-lg p-5 hover:border-olive-300 transition w-56 flex-shrink-0">
                <Factory className="h-8 w-8 text-olive-500 mx-auto mb-2" />
                <h4 className="text-lg font-semibold text-olive-800 mb-1 text-center">Envasadora</h4>
                <p className="text-olive-500 text-center text-sm">
                  Procesa, certifica y envasa
                </p>
                <div className="mt-3 pt-3 border-t border-cream-200 space-y-1">
                  <p className="text-xs text-olive-400">&#10003; Registrar procesos</p>
                  <p className="text-xs text-olive-400">&#10003; Emitir certificados</p>
                  <p className="text-xs text-olive-400">&#10003; Crear productos</p>
                </div>
              </div>

              <ArrowRight className="h-6 w-6 text-olive-300 flex-shrink-0" />

              <div className="bg-white border border-cream-200 rounded-lg p-5 hover:border-olive-300 transition w-56 flex-shrink-0">
                <Truck className="h-8 w-8 text-olive-500 mx-auto mb-2" />
                <h4 className="text-lg font-semibold text-olive-800 mb-1 text-center">Distribuidor</h4>
                <p className="text-olive-500 text-center text-sm">
                  Distribuye el producto final
                </p>
                <div className="mt-3 pt-3 border-t border-cream-200 space-y-1">
                  <p className="text-xs text-olive-400">&#10003; Recibir productos</p>
                  <p className="text-xs text-olive-400">&#10003; Gestionar inventario</p>
                  <p className="text-xs text-olive-400">&#10003; Enviar a clientes</p>
                </div>
              </div>

              <ArrowRight className="h-6 w-6 text-olive-300 flex-shrink-0" />

              <div className="bg-white border border-cream-200 rounded-lg p-5 hover:border-olive-300 transition w-56 flex-shrink-0">
                <ShoppingCart className="h-8 w-8 text-olive-500 mx-auto mb-2" />
                <h4 className="text-lg font-semibold text-olive-800 mb-1 text-center">Cliente</h4>
                <p className="text-olive-500 text-center text-sm">
                  Verifica la trazabilidad
                </p>
                <div className="mt-3 pt-3 border-t border-cream-200 space-y-1">
                  <p className="text-xs text-olive-400">&#10003; Ver trazabilidad</p>
                  <p className="text-xs text-olive-400">&#10003; Verificar origen</p>
                  <p className="text-xs text-olive-400">&#10003; Consultar certificados</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-cream-100 py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h3 className="text-2xl font-semibold text-olive-800 mb-10 text-center">Trazabilidad en Blockchain</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white border border-cream-200 rounded-lg p-6">
                <Shield className="h-8 w-8 text-olive-500 mb-3" />
                <h4 className="text-lg font-semibold text-olive-800 mb-2">100% Transparente</h4>
                <p className="text-olive-500 text-sm">
                  Cada movimiento queda registrado en blockchain, creando un historial inmutable de toda la cadena.
                </p>
              </div>

              <div className="bg-white border border-cream-200 rounded-lg p-6">
                <ClipboardList className="h-8 w-8 text-olive-500 mb-3" />
                <h4 className="text-lg font-semibold text-olive-800 mb-2">Procesos Certificados</h4>
                <p className="text-olive-500 text-sm">
                  Cada proceso industrial y certificacion queda registrado: desde la recepcion hasta el envasado.
                </p>
              </div>

              <div className="bg-white border border-cream-200 rounded-lg p-6">
                <Zap className="h-8 w-8 text-gold-500 mb-3" />
                <h4 className="text-lg font-semibold text-olive-800 mb-2">Rapido y Seguro</h4>
                <p className="text-olive-500 text-sm">
                  Construido sobre Solana, transacciones en milisegundos con costes minimos y maxima seguridad.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-olive-100 py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center border border-olive-200 rounded-lg p-10 bg-white">
            <h3 className="text-2xl font-semibold text-olive-800 mb-4">Del Olivar a tu Mesa</h3>
            <p className="text-base text-olive-500 mb-6">
              Trazabilidad completa de aceitunas envasadas con procesos industriales
              y certificaciones verificables en blockchain.
            </p>
            {!publicKey ? (
              <div className="flex justify-center">
                <WalletMultiButton />
              </div>
            ) : (
              <Link
                href="/dashboard"
                className="inline-block bg-olive-600 text-white font-medium py-3 px-10 rounded-lg hover:bg-olive-700 transition"
              >
                Acceder al Panel
              </Link>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-cream-50 border-t border-cream-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-olive-400 text-sm">
            &copy; 2026 Trazabilidad Aceitunas - TFM Blockchain en Solana
          </p>
        </div>
      </footer>
    </div>
  );
}
