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
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (mod) => mod.WalletMultiButton,
    ),
  { ssr: false },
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
              Olive Traceability
            </h1>
            <p className="text-sm text-olive-400 mt-0.5">
              Packaged olive traceability on Solana
            </p>
          </div>
          <WalletMultiButton />
        </div>
      </header>

      <main>
        <section className="bg-gradient-to-br from-olive-50 via-cream-50 to-olive-100 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="bg-olive-100 rounded-2xl p-4 w-fit mx-auto mb-6">
              <Leaf className="h-10 w-10 text-olive-600" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-olive-800 mb-4 leading-tight">
              Packaged Olive
              <br />
              Traceability
            </h2>
            <p className="text-lg text-olive-500 max-w-2xl mx-auto mb-10 leading-relaxed">
              Decentralized traceability system on Solana for packaged olives.
              Track the product from the grove to your table with full
              transparency.
            </p>

            {publicKey ? (
              <Link
                href="/dashboard"
                className="inline-block bg-olive-600 text-white font-medium py-3 px-10 rounded-xl hover:bg-olive-700 shadow-md hover:shadow-lg transition-all duration-200 text-base"
              >
                Go to Dashboard {role && `(${formatRole(role)})`}
              </Link>
            ) : (
              <p className="text-olive-400 text-base">
                Connect your wallet to get started
              </p>
            )}
          </div>
        </section>

        <section className="bg-white py-14 px-4 sm:px-6 lg:px-8 overflow-x-auto">
          <div className="max-w-full mx-auto">
            <h3 className="text-2xl font-semibold text-olive-800 mb-10 text-center">
              Traceability Chain
            </h3>
            <div className="flex gap-4 items-center justify-center min-w-max md:min-w-full px-4">
              <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover w-56 flex-shrink-0">
                <Leaf className="h-8 w-8 text-olive-500 mx-auto mb-2" />
                <h4 className="text-lg font-semibold text-olive-800 mb-1 text-center">
                  Producer
                </h4>
                <p className="text-olive-500 text-center text-sm">
                  Grows and harvests the olives
                </p>
                <div className="mt-3 pt-3 border-t border-cream-200 space-y-1">
                  <p className="text-xs text-olive-400">
                    &#10003; Create batches
                  </p>
                  <p className="text-xs text-olive-400">
                    &#10003; Register harvests
                  </p>
                  <p className="text-xs text-olive-400">
                    &#10003; Send to factory
                  </p>
                </div>
              </div>

              <ArrowRight className="h-6 w-6 text-olive-300 flex-shrink-0" />

              <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover w-56 flex-shrink-0">
                <Factory className="h-8 w-8 text-olive-500 mx-auto mb-2" />
                <h4 className="text-lg font-semibold text-olive-800 mb-1 text-center">
                  Factory
                </h4>
                <p className="text-olive-500 text-center text-sm">
                  Processes, certifies and packages
                </p>
                <div className="mt-3 pt-3 border-t border-cream-200 space-y-1">
                  <p className="text-xs text-olive-400">
                    &#10003; Register processes
                  </p>
                  <p className="text-xs text-olive-400">
                    &#10003; Issue certificates
                  </p>
                  <p className="text-xs text-olive-400">
                    &#10003; Create products
                  </p>
                </div>
              </div>

              <ArrowRight className="h-6 w-6 text-olive-300 flex-shrink-0" />

              <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover w-56 flex-shrink-0">
                <Truck className="h-8 w-8 text-olive-500 mx-auto mb-2" />
                <h4 className="text-lg font-semibold text-olive-800 mb-1 text-center">
                  Retailer
                </h4>
                <p className="text-olive-500 text-center text-sm">
                  Distributes the final product
                </p>
                <div className="mt-3 pt-3 border-t border-cream-200 space-y-1">
                  <p className="text-xs text-olive-400">
                    &#10003; Receive products
                  </p>
                  <p className="text-xs text-olive-400">
                    &#10003; Manage inventory
                  </p>
                  <p className="text-xs text-olive-400">
                    &#10003; Send to customers
                  </p>
                </div>
              </div>

              <ArrowRight className="h-6 w-6 text-olive-300 flex-shrink-0" />

              <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-5 card-hover w-56 flex-shrink-0">
                <ShoppingCart className="h-8 w-8 text-olive-500 mx-auto mb-2" />
                <h4 className="text-lg font-semibold text-olive-800 mb-1 text-center">
                  Consumer
                </h4>
                <p className="text-olive-500 text-center text-sm">
                  Verifies traceability
                </p>
                <div className="mt-3 pt-3 border-t border-cream-200 space-y-1">
                  <p className="text-xs text-olive-400">
                    &#10003; View traceability
                  </p>
                  <p className="text-xs text-olive-400">
                    &#10003; Verify origin
                  </p>
                  <p className="text-xs text-olive-400">
                    &#10003; Check certificates
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-cream-100 py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h3 className="text-2xl font-semibold text-olive-800 mb-10 text-center">
              Blockchain Traceability
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-6 card-hover">
                <Shield className="h-8 w-8 text-olive-500 mb-3" />
                <h4 className="text-lg font-semibold text-olive-800 mb-2">
                  100% Transparent
                </h4>
                <p className="text-olive-500 text-sm">
                  Every movement is recorded on blockchain, creating an
                  immutable history of the entire chain.
                </p>
              </div>

              <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-6 card-hover">
                <ClipboardList className="h-8 w-8 text-olive-500 mb-3" />
                <h4 className="text-lg font-semibold text-olive-800 mb-2">
                  Certified Processes
                </h4>
                <p className="text-olive-500 text-sm">
                  Every industrial process and certification is recorded: from
                  reception to packaging.
                </p>
              </div>

              <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-6 card-hover">
                <Zap className="h-8 w-8 text-gold-500 mb-3" />
                <h4 className="text-lg font-semibold text-olive-800 mb-2">
                  Fast and Secure
                </h4>
                <p className="text-olive-500 text-sm">
                  Built on Solana, millisecond transactions with minimal costs
                  and maximum security.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-olive-100 py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center border border-olive-200 rounded-2xl p-10 bg-white shadow-sm">
            <h3 className="text-2xl font-semibold text-olive-800 mb-4">
              From the Grove to Your Table
            </h3>
            <p className="text-base text-olive-500 mb-6">
              Complete traceability of packaged olives with industrial processes
              and verifiable certifications on blockchain.
            </p>
            {!publicKey ? (
              <div className="flex justify-center">
                <WalletMultiButton />
              </div>
            ) : (
              <Link
                href="/dashboard"
                className="inline-block bg-olive-600 text-white font-medium py-3 px-10 rounded-xl hover:bg-olive-700 shadow-md hover:shadow-lg transition-all duration-200"
              >
                Go to Dashboard
              </Link>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-cream-50 border-t border-cream-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-olive-400 text-sm">
            &copy; 2026 Olive Traceability - Blockchain TFM on Solana
          </p>
        </div>
      </footer>
    </div>
  );
}
