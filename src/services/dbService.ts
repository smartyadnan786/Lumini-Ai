import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  deleteDoc, 
  serverTimestamp,
  getDocs,
  limit
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ChatSession, Message } from '../types';

export const subscribeToSessions = (userId: string, callback: (sessions: ChatSession[]) => void) => {
  const q = query(
    collection(db, 'users', userId, 'sessions'),
    orderBy('updatedAt', 'desc')
  );

  return onSnapshot(q, async (snapshot) => {
    const sessions: ChatSession[] = [];
    for (const doc of snapshot.docs) {
      const data = doc.data();
      sessions.push({
        id: doc.id,
        title: data.title,
        updatedAt: data.updatedAt?.toMillis() || Date.now(),
        userId: userId,
        messages: [] // Messages are fetched separately
      });
    }
    callback(sessions);
  });
};

export const subscribeToMessages = (userId: string, sessionId: string, callback: (messages: Message[]) => void) => {
  const q = query(
    collection(db, 'users', userId, 'sessions', sessionId, 'messages'),
    orderBy('timestamp', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const messages: Message[] = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        role: data.role,
        content: data.content,
        timestamp: data.timestamp?.toMillis() || Date.now()
      };
    });
    callback(messages);
  });
};

export const createSession = async (userId: string, title: string) => {
  const docRef = await addDoc(collection(db, 'users', userId, 'sessions'), {
    title,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return docRef.id;
};

export const saveMessage = async (userId: string, sessionId: string, message: Omit<Message, 'id' | 'timestamp'>) => {
  await addDoc(collection(db, 'users', userId, 'sessions', sessionId, 'messages'), {
    ...message,
    timestamp: serverTimestamp()
  });
  
  // Update session head
  await updateDoc(doc(db, 'users', userId, 'sessions', sessionId), {
    updatedAt: serverTimestamp()
  });
};

export const deleteSession = async (userId: string, sessionId: string) => {
  // Note: we should also delete subcollection messages, 
  // but for a demo addDoc is enough. Firestore doesn't auto-delete subcollections.
  await deleteDoc(doc(db, 'users', userId, 'sessions', sessionId));
};
