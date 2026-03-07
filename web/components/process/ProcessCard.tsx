"use client";

import { ProcessRecord } from "@/lib/hooks/useProcesses";
import { formatAddress, formatDate, formatAmount } from "@/lib/utils/format";

interface ProcessCardProps {
  process: ProcessRecord;
}

export function ProcessCard({ process }: ProcessCardProps) {
  return (
    <div className="bg-white border border-cream-200 rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow duration-200">
      <div className="flex justify-between items-start mb-3">
        <span className="bg-olive-700 text-white px-3 py-1 rounded-full text-xs font-bold">
          {process.processType}
        </span>
        <span className="text-xs text-olive-400">
          {formatDate(process.timestamp)}
        </span>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-olive-400">Token:</span>
          <span className="font-mono text-xs">{formatAddress(process.tokenMint)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-olive-400">Operator:</span>
          <span className="font-mono text-xs">{formatAddress(process.operator)}</span>
        </div>
        {process.location && (
          <div className="flex justify-between">
            <span className="text-olive-400">Location:</span>
            <span className="text-xs">{process.location}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-olive-400">Input/Output:</span>
          <span className="text-xs font-bold">
            {formatAmount(process.inputQuantity.toString())} → {formatAmount(process.outputQuantity.toString())}
          </span>
        </div>
        {process.metadata && (
          <p className="text-xs text-olive-500 mt-2 border-t border-cream-200 pt-2">
            {process.metadata}
          </p>
        )}
      </div>
    </div>
  );
}
