import { CertificateSummary } from "@/lib/utils/tokenTraceability";

function normalizeEnumValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value) {
    return Object.keys(value)[0] || "";
  }
  return "";
}

/**
 * Resolve the original producer address for a token.
 * If the token was created by a producer, returns the creator directly.
 * Otherwise, traces sourceTokens to find the producer origin.
 */
export async function resolveProducer(
  program: any,
  tokenAccounts: any[],
): Promise<string | undefined> {
  if (tokenAccounts.length === 0) return undefined;

  const traceToken = tokenAccounts[0].account;
  const creatorRole = normalizeEnumValue(traceToken.creatorRole);

  if (creatorRole === "producer") {
    return traceToken.creator.toString();
  }

  const sourceTokens: any[] = traceToken.sourceTokens || [];
  for (const sourceMint of sourceTokens) {
    try {
      const sourceAccounts = await program.account.traceToken.all([
        { memcmp: { offset: 8, bytes: sourceMint.toString() } },
      ]);
      if (sourceAccounts.length > 0) {
        const sourceRole = normalizeEnumValue(sourceAccounts[0].account.creatorRole);
        if (sourceRole === "producer") {
          return sourceAccounts[0].account.creator.toString();
        }
      }
    } catch {
      continue;
    }
  }

  return undefined;
}

/**
 * Collect all related mints in the supply chain for a token.
 * Traces both directions:
 *   - backward: this token's sourceTokens
 *   - forward: tokens that reference this mint in their sourceTokens
 */
export async function collectSupplyChainMints(
  program: any,
  tokenAccounts: any[],
): Promise<string[]> {
  if (tokenAccounts.length === 0) return [];

  const traceToken = tokenAccounts[0].account;
  const ownMint = traceToken.mint.toString();
  const mints = new Set<string>([ownMint]);

  // Backward: sourceTokens of this token
  const sourceTokens: any[] = traceToken.sourceTokens || [];
  for (const sourceMint of sourceTokens) {
    mints.add(sourceMint.toString());
  }

  // Forward: tokens that list this mint as a sourceToken
  try {
    const allTokens = await program.account.traceToken.all();
    for (const acc of allTokens) {
      const sources: any[] = acc.account.sourceTokens || [];
      const hasMint = sources.some((s: any) => mints.has(s.toString()));
      if (hasMint) {
        mints.add(acc.account.mint.toString());
      }
    }
  } catch {
    // ignore
  }

  return [...mints];
}

/**
 * Collect certificates from the entire supply chain
 * (own token + sourceTokens + derived tokens).
 */
export async function collectSupplyChainCertificates(
  program: any,
  tokenAccounts: any[],
): Promise<CertificateSummary[]> {
  const mints = await collectSupplyChainMints(program, tokenAccounts);
  if (mints.length === 0) return [];

  const mintSet = new Set(mints);

  try {
    const allCerts = await program.account.certificate.all();
    return allCerts
      .filter((c: any) => mintSet.has(c.account.tokenMint.toString()))
      .map((c: any) => ({
        certType: c.account.certType as string,
        status: normalizeEnumValue(c.account.status),
      }));
  } catch {
    return [];
  }
}
