import { db, storage } from './firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export interface Organization {
  id?: string;
  name: string;
  description: string;
  logo?: string;
  email: string;
  phone: string;
  address: string;
  registrationNumber: string;
  status: 'active' | 'suspended' | 'inactive';
  type: 'bank' | 'mfo' | 'sacco' | 'ngo' | 'coop';
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export async function createOrganization(org: Omit<Organization, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'organizations'), {
      ...org,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating organization:', error);
    throw new Error('Failed to create organization');
  }
}

export async function getOrganizations(): Promise<Organization[]> {
  try {
    const querySnapshot = await getDocs(collection(db, 'organizations'));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    })) as Organization[];
  } catch (error) {
    console.error('Error getting organizations:', error);
    return [];
  }
}

export async function updateOrganization(orgId: string, updates: Partial<Organization>): Promise<void> {
  try {
    await updateDoc(doc(db, 'organizations', orgId), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating organization:', error);
    throw new Error('Failed to update organization');
  }
}

export async function deleteOrganization(orgId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'organizations', orgId));
  } catch (error) {
    console.error('Error deleting organization:', error);
    throw new Error('Failed to delete organization');
  }
}

export async function uploadOrgLogo(orgId: string, file: File): Promise<string> {
  try {
    const fileName = `org-logos/${orgId}-${Date.now()}.png`;
    const fileRef = ref(storage, fileName);
    await uploadBytes(fileRef, file);
    return await getDownloadURL(fileRef);
  } catch (error) {
    console.error('Error uploading logo:', error);
    throw new Error('Failed to upload logo');
  }
}
