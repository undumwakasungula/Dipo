import { db } from './firebase';
import { collection, query, where, getDocs, doc, deleteDoc, updateDoc, Timestamp } from 'firebase/firestore';

export interface ManagedFile {
  id: string;
  userId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  category: 'kyc' | 'loan' | 'savings' | 'other';
  documentType: string;
  uploadedAt: Date;
  expiresAt?: Date;
  status: 'active' | 'archived' | 'deleted';
  downloadUrl: string;
  uploadedBy?: string;
}

// Allowed file types
export const ALLOWED_FILE_TYPES = {
  'image/jpeg': { ext: 'jpg', size: 5 * 1024 * 1024 }, // 5MB
  'image/png': { ext: 'png', size: 5 * 1024 * 1024 },
  'application/pdf': { ext: 'pdf', size: 10 * 1024 * 1024 }, // 10MB
};

// Document types
export const DOCUMENT_TYPES = {
  kyc: ['National ID', 'Passport', 'Drivers License', 'Voter ID'],
  proof_of_address: ['Utility Bill', 'Lease Agreement', 'Official Letter'],
  selfie: ['Selfie'],
  loan_docs: ['Loan Agreement', 'Repayment Schedule', 'Insurance'],
  savings_docs: ['Savings Receipt', 'Group Certificate'],
};

export async function getUserFiles(userId: string): Promise<ManagedFile[]> {
  try {
    const filesQuery = query(
      collection(db, 'user_files'),
      where('userId', '==', userId),
      where('status', '==', 'active')
    );
    const filesSnap = await getDocs(filesQuery);
    return filesSnap.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      uploadedAt: doc.data().uploadedAt?.toDate() || new Date(),
      expiresAt: doc.data().expiresAt?.toDate(),
    } as ManagedFile));
  } catch (error) {
    console.error('Error fetching user files:', error);
    return [];
  }
}

export async function deleteFile(fileId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'user_files', fileId));
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
}

export async function archiveFile(fileId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'user_files', fileId), {
      status: 'archived',
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error archiving file:', error);
    throw error;
  }
}

export function validateFile(file: File): { valid: boolean; error?: string } {
  // Check file type
  if (!Object.keys(ALLOWED_FILE_TYPES).includes(file.type)) {
    return { valid: false, error: 'File type not allowed. Use JPG, PNG, or PDF.' };
  }

  // Check file size
  const allowed = ALLOWED_FILE_TYPES[file.type as keyof typeof ALLOWED_FILE_TYPES];
  if (file.size > allowed.size) {
    return { valid: false, error: `File too large. Maximum ${allowed.size / 1024 / 1024}MB allowed.` };
  }

  return { valid: true };
}

export function getFileCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    kyc: '🆔',
    loan: '📋',
    savings: '💰',
    other: '📄',
  };
  return icons[category] || '📄';
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
