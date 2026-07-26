import { db } from './firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';

export interface GroupMeeting {
  id?: string;
  groupId: string;
  date: Date;
  attendees: string[];
  contributions: Record<string, number>;
  notes: string;
  recordedBy: string;
  createdAt?: Date;
}

export async function recordMeeting(meeting: Omit<GroupMeeting, 'id' | 'createdAt'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'group_meetings'), {
    ...meeting,
    date: Timestamp.fromDate(meeting.date),
    createdAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function getGroupMeetings(groupId: string): Promise<GroupMeeting[]> {
  const q = query(collection(db, 'group_meetings'), where('groupId', '==', groupId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    date: doc.data().date?.toDate(),
    createdAt: doc.data().createdAt?.toDate(),
  })) as GroupMeeting[];
}
