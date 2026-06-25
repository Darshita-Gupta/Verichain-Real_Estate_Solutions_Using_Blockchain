import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_DIR = path.join(__dirname, "..", "data");
const DB_PATH = path.join(DB_DIR, "propchain.db");

let db: Database.Database;

export function initDatabase() {
  // Create data directory if it doesn't exist
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS properties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token_id INTEGER NOT NULL UNIQUE,
      document_hash TEXT NOT NULL UNIQUE,
      property_address TEXT NOT NULL,
      city TEXT NOT NULL,
      country TEXT NOT NULL,
      square_feet INTEGER,
      property_type TEXT NOT NULL,
      owner_address TEXT NOT NULL,
      original_owner TEXT NOT NULL,
      society_id TEXT NOT NULL,
      is_verified BOOLEAN DEFAULT 0,
      is_frozen BOOLEAN DEFAULT 0,
      minted_at INTEGER NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      property_id INTEGER,
      document_hash TEXT NOT NULL UNIQUE,
      file_path TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      uploaded_by TEXT NOT NULL,
      uploaded_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (property_id) REFERENCES properties(id)
    );

    CREATE TABLE IF NOT EXISTS escrows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      escrow_id INTEGER NOT NULL UNIQUE,
      seller_address TEXT NOT NULL,
      buyer_address TEXT NOT NULL,
      token_id INTEGER NOT NULL,
      price TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      completed_at INTEGER,
      FOREIGN KEY (token_id) REFERENCES properties(token_id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tx_hash TEXT NOT NULL UNIQUE,
      event_type TEXT NOT NULL,
      token_id INTEGER,
      from_address TEXT,
      to_address TEXT,
      value TEXT,
      block_number INTEGER NOT NULL,
      timestamp INTEGER NOT NULL,
      data TEXT
    );

    CREATE TABLE IF NOT EXISTS societies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      society_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      country TEXT NOT NULL,
      verifier_address TEXT,
      is_verified BOOLEAN DEFAULT 0,
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    CREATE TABLE IF NOT EXISTS society_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      society_id INTEGER NOT NULL,
      document_hash TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      uploaded_by TEXT NOT NULL,
      uploaded_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    CREATE INDEX IF NOT EXISTS idx_properties_token_id ON properties(token_id);
    CREATE INDEX IF NOT EXISTS idx_properties_owner ON properties(owner_address);
    CREATE INDEX IF NOT EXISTS idx_properties_society ON properties(society_id);
    CREATE INDEX IF NOT EXISTS idx_documents_hash ON documents(document_hash);
    CREATE INDEX IF NOT EXISTS idx_escrows_status ON escrows(status);
    CREATE INDEX IF NOT EXISTS idx_transactions_token ON transactions(token_id);
    CREATE INDEX IF NOT EXISTS idx_society_documents_society_id ON society_documents(society_id);
    CREATE INDEX IF NOT EXISTS idx_society_documents_hash ON society_documents(document_hash);
  `);

  console.log("Database initialized at:", DB_PATH);
  return db;
}

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error("Database not initialized. Call initDatabase() first.");
  }
  return db;
}

// Property queries
export const propertyQueries = {
  insert: (property: any) => {
    const stmt = db.prepare(`
      INSERT INTO properties (
        token_id, document_hash, property_address, city, country,
        square_feet, property_type, owner_address, original_owner,
        society_id, is_verified, minted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      property.tokenId,
      property.documentHash,
      property.propertyAddress,
      property.city,
      property.country,
      property.squareFeet,
      property.propertyType,
      property.ownerAddress,
      property.originalOwner,
      property.societyId,
      property.isVerified ? 1 : 0,
      property.mintedAt
    );
  },

  getByTokenId: (tokenId: number) => {
    return db.prepare("SELECT * FROM properties WHERE token_id = ?").get(tokenId);
  },

  getByOwner: (ownerAddress: string) => {
    return db.prepare("SELECT * FROM properties WHERE owner_address = ?").all(ownerAddress);
  },

  getAll: (limit = 100, offset = 0) => {
    return db.prepare("SELECT * FROM properties ORDER BY created_at DESC LIMIT ? OFFSET ?").all(limit, offset);
  },

  updateOwner: (tokenId: number, newOwner: string) => {
    return db.prepare("UPDATE properties SET owner_address = ?, updated_at = strftime('%s', 'now') WHERE token_id = ?")
      .run(newOwner, tokenId);
  },

  updateVerification: (tokenId: number, isVerified: boolean) => {
    return db.prepare("UPDATE properties SET is_verified = ?, updated_at = strftime('%s', 'now') WHERE token_id = ?")
      .run(isVerified ? 1 : 0, tokenId);
  },

  updateFrozen: (tokenId: number, isFrozen: boolean) => {
    return db.prepare("UPDATE properties SET is_frozen = ?, updated_at = strftime('%s', 'now') WHERE token_id = ?")
      .run(isFrozen ? 1 : 0, tokenId);
  },
};

// Document queries
export const documentQueries = {
  insert: (document: any) => {
    const stmt = db.prepare(`
      INSERT INTO documents (
        property_id, document_hash, file_path, file_name,
        file_size, mime_type, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      document.propertyId,
      document.documentHash,
      document.filePath,
      document.fileName,
      document.fileSize,
      document.mimeType,
      document.uploadedBy
    );
  },

  getByHash: (documentHash: string) => {
    return db.prepare("SELECT * FROM documents WHERE document_hash = ?").get(documentHash);
  },

  getByPropertyId: (propertyId: number) => {
    return db.prepare("SELECT * FROM documents WHERE property_id = ? ORDER BY uploaded_at DESC").all(propertyId);
  },
};

// Escrow queries
export const escrowQueries = {
  insert: (escrow: any) => {
    const stmt = db.prepare(`
      INSERT INTO escrows (
        escrow_id, seller_address, buyer_address, token_id,
        price, status, created_at, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      escrow.escrowId,
      escrow.sellerAddress,
      escrow.buyerAddress,
      escrow.tokenId,
      escrow.price,
      escrow.status,
      escrow.createdAt,
      escrow.expiresAt
    );
  },

  getById: (escrowId: number) => {
    return db.prepare("SELECT * FROM escrows WHERE escrow_id = ?").get(escrowId);
  },

  getByBuyer: (buyerAddress: string) => {
    return db.prepare("SELECT * FROM escrows WHERE buyer_address = ? ORDER BY created_at DESC").all(buyerAddress);
  },

  getBySeller: (sellerAddress: string) => {
    return db.prepare("SELECT * FROM escrows WHERE seller_address = ? ORDER BY created_at DESC").all(sellerAddress);
  },

  updateStatus: (escrowId: number, status: string, completedAt?: number) => {
    if (completedAt) {
      return db.prepare("UPDATE escrows SET status = ?, completed_at = ? WHERE escrow_id = ?")
        .run(status, completedAt, escrowId);
    }
    return db.prepare("UPDATE escrows SET status = ? WHERE escrow_id = ?").run(status, escrowId);
  },
};

// Transaction queries
export const transactionQueries = {
  insert: (tx: any) => {
    const stmt = db.prepare(`
      INSERT INTO transactions (
        tx_hash, event_type, token_id, from_address, to_address,
        value, block_number, timestamp, data
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      tx.txHash,
      tx.eventType,
      tx.tokenId,
      tx.fromAddress,
      tx.toAddress,
      tx.value,
      tx.blockNumber,
      tx.timestamp,
      tx.data ? JSON.stringify(tx.data) : null
    );
  },

  getByTokenId: (tokenId: number) => {
    return db.prepare("SELECT * FROM transactions WHERE token_id = ? ORDER BY timestamp DESC").all(tokenId);
  },

  getRecent: (limit = 50) => {
    return db.prepare("SELECT * FROM transactions ORDER BY timestamp DESC LIMIT ?").all(limit);
  },
};

// Society queries
export const societyQueries = {
  insert: (society: any) => {
    const stmt = db.prepare(`
      INSERT INTO societies (
        society_id, name, address, city, country, verifier_address, is_verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      society.societyId,
      society.name,
      society.address,
      society.city,
      society.country,
      society.verifierAddress,
      society.isVerified ? 1 : 0
    );
  },

  getById: (societyId: string) => {
    return db.prepare("SELECT * FROM societies WHERE society_id = ?").get(societyId);
  },

  getAll: () => {
    return db.prepare("SELECT * FROM societies ORDER BY created_at DESC").all();
  },
};

// Society Document queries
export const societyDocumentQueries = {
  insert: (document: any) => {
    const stmt = db.prepare(`
      INSERT INTO society_documents (
        society_id, document_hash, file_path, file_name,
        file_size, mime_type, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      document.societyId,
      document.documentHash,
      document.filePath,
      document.fileName,
      document.fileSize,
      document.mimeType,
      document.uploadedBy
    );
  },

  getBySocietyId: (societyId: number) => {
    return db.prepare("SELECT * FROM society_documents WHERE society_id = ? ORDER BY uploaded_at DESC").all(societyId);
  },

  getByHash: (documentHash: string) => {
    return db.prepare("SELECT * FROM society_documents WHERE document_hash = ?").get(documentHash);
  },
};
