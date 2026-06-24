import crypto from "crypto";
import fs from "fs";

/**
 * Generate SHA-256 hash from file buffer
 */
export function generateFileHash(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

/**
 * Generate SHA-256 hash from file path
 */
export function generateFileHashFromPath(filePath: string): string {
  const fileBuffer = fs.readFileSync(filePath);
  return generateFileHash(fileBuffer);
}

/**
 * Generate SHA-256 hash from string
 */
export function generateStringHash(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

/**
 * Verify file hash matches expected hash
 */
export function verifyFileHash(filePath: string, expectedHash: string): boolean {
  const actualHash = generateFileHashFromPath(filePath);
  return actualHash === expectedHash;
}

/**
 * Generate a unique property identifier
 */
export function generatePropertyId(address: string, city: string, country: string): string {
  const data = `${address}-${city}-${country}-${Date.now()}`;
  return generateStringHash(data).substring(0, 16);
}
