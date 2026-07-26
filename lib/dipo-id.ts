/**
 * DIPO ID Generation and Management
 * Format: DIPO-MW-XXXX-YYYY where XXXX and YYYY are random alphanumeric
 */

export function generateDIPOId(): string {
  const generateRandomCode = (length: number): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const code1 = generateRandomCode(4);
  const code2 = generateRandomCode(4);
  return `DIPO-MW-${code1}-${code2}`;
}

export function formatDIPOId(id: string): string {
  // Ensure consistent formatting
  return id.toUpperCase();
}

export function isValidDIPOId(id: string): boolean {
  const dipoIdRegex = /^DIPO-MW-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  return dipoIdRegex.test(id);
}

export function generateQRCodeData(dipoId: string): string {
  // Generate QR code data containing DIPO ID
  return JSON.stringify({
    type: 'DIPO_ID',
    id: dipoId,
    generatedAt: new Date().toISOString(),
  });
}
