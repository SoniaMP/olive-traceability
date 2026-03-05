import { formatDistance } from "date-fns";

const ROLE_LABELS: Record<string, string> = {
  producer: "Agricultor",
  factory: "Envasadora",
  retailer: "Distribuidor",
  consumer: "Cliente",
};

/**
 * Format a Solana address for display (truncate to aaaa...bbbb format)
 */
export function formatAddress(address: any): string {
  if (!address) return "";
  const addressStr = address.toString ? address.toString() : String(address);
  if (addressStr.length < 8) return addressStr;
  return `${addressStr.slice(0, 4)}...${addressStr.slice(-4)}`;
}

/**
 * Format a timestamp for display
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return formatDistance(date, new Date(), { addSuffix: true });
}

/**
 * Format a role name for display in Spanish (olive domain)
 */
export function formatRole(role: any): string {
  if (!role) return "";

  if (typeof role === "object") {
    const roleKey = Object.keys(role)[0];
    return ROLE_LABELS[roleKey] || roleKey;
  }

  if (typeof role === "string") {
    return ROLE_LABELS[role] || role;
  }

  return "";
}

/**
 * Format token amount for display
 */
export function formatAmount(amount: any): string {
  if (!amount && amount !== 0) return "0";
  const str = amount.toString();
  return str.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
