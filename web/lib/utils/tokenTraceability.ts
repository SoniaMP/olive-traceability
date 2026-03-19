import { ProcessRecord } from "@/lib/hooks/useProcesses";
import { CertificateRecord } from "@/lib/hooks/useCertificates";

export interface CertificateSummary {
  certType: string;
  status: string;
}

export function buildLatestProcessMap(
  processes: ProcessRecord[],
): Map<string, string> {
  const byToken = new Map<string, ProcessRecord>();

  for (const p of processes) {
    const key = p.tokenMint.toString();
    const existing = byToken.get(key);
    if (!existing || p.timestamp > existing.timestamp) {
      byToken.set(key, p);
    }
  }

  const result = new Map<string, string>();
  for (const [key, p] of byToken) {
    result.set(key, p.processType);
  }
  return result;
}

export function buildCertificatesByTokenMap(
  certificates: CertificateRecord[],
): Map<string, CertificateSummary[]> {
  const result = new Map<string, CertificateSummary[]>();

  for (const c of certificates) {
    const key = c.tokenMint.toString();
    const list = result.get(key) ?? [];
    list.push({ certType: c.certType, status: c.status });
    result.set(key, list);
  }

  return result;
}
