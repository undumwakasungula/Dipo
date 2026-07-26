export function generateWalletID(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `WLT${timestamp}${randomPart}`;
}

export function validateWalletID(walletId: string): boolean {
  return /^WLT[A-Z0-9]{13,}$/.test(walletId);
}
