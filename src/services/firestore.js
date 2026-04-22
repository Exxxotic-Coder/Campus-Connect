import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebase';

// User Operations
export const createUserDocument = async (uid, userData) => {
  try {
    await setDoc(doc(db, 'users', uid), {
      uid,
      ...userData,
      isAdminApproved: userData.role === 'admin' ? false : true,
      createdAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error creating user document:', error);
    return { success: false, error: error.message };
  }
};

export const getUserDocument = async (uid) => {
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { success: true, data: docSnap.data() };
    } else {
      return { success: false, error: 'User not found' };
    }
  } catch (error) {
    console.error('Error getting user document:', error);
    return { success: false, error: error.message };
  }
};

export const updateUserDocument = async (uid, updates) => {
  try {
    await updateDoc(doc(db, 'users', uid), updates);
    return { success: true };
  } catch (error) {
    console.error('Error updating user document:', error);
    return { success: false, error: error.message };
  }
};

// Admin Approval Operations
export const getPendingAdmins = async () => {
  try {
    const q = query(
      collection(db, 'users'),
      where('role', '==', 'admin'),
      where('isAdminApproved', '==', false)
    );
    const querySnapshot = await getDocs(q);
    const admins = [];
    querySnapshot.forEach((doc) => {
      admins.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: admins };
  } catch (error) {
    console.error('Error getting pending admins:', error);
    return { success: false, error: error.message };
  }
};

export const approveAdmin = async (uid) => {
  try {
    await updateDoc(doc(db, 'users', uid), {
      isAdminApproved: true,
      approvedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error approving admin:', error);
    return { success: false, error: error.message };
  }
};

// Post Operations
export const createPost = async (postData) => {
  try {
    const docRef = await addDoc(collection(db, 'posts'), {
      ...postData,
      createdAt: serverTimestamp(),
      likes: [],
      comments: []
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error creating post:', error);
    return { success: false, error: error.message };
  }
};

export const getPosts = async (category = null) => {
  try {
    let q;
    if (category) {
      q = query(
        collection(db, 'posts'),
        where('category', '==', category),
        orderBy('createdAt', 'asc')
      );
    } else {
      q = query(collection(db, 'posts'), orderBy('createdAt', 'asc'));
    }

    const querySnapshot = await getDocs(q);
    const posts = [];
    querySnapshot.forEach((doc) => {
      posts.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: posts };
  } catch (error) {
    console.error('Error getting posts:', error);
    return { success: false, error: error.message };
  }
};

export const getUserPosts = async (userId) => {
  try {
    const q = query(
      collection(db, 'posts'),
      where('authorId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const posts = [];
    querySnapshot.forEach((doc) => {
      posts.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: posts };
  } catch (error) {
    console.error('Error getting user posts:', error);
    return { success: false, error: error.message };
  }
};

export const updatePost = async (postId, updates) => {
  try {
    await updateDoc(doc(db, 'posts', postId), {
      ...updates,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating post:', error);
    return { success: false, error: error.message };
  }
};

export const deletePost = async (postId) => {
  try {
    await deleteDoc(doc(db, 'posts', postId));
    return { success: true };
  } catch (error) {
    console.error('Error deleting post:', error);
    return { success: false, error: error.message };
  }
};

export const toggleLike = async (postId, userId) => {
  try {
    const postRef = doc(db, 'posts', postId);
    const postSnap = await getDoc(postRef);

    if (postSnap.exists()) {
      const currentLikes = postSnap.data().likes || [];
      const hasLiked = currentLikes.includes(userId);

      if (hasLiked) {
        await updateDoc(postRef, {
          likes: currentLikes.filter(id => id !== userId)
        });
      } else {
        await updateDoc(postRef, {
          likes: [...currentLikes, userId]
        });
      }
      return { success: true, liked: !hasLiked };
    }
    return { success: false, error: 'Post not found' };
  } catch (error) {
    console.error('Error toggling like:', error);
    return { success: false, error: error.message };
  }
};

// Comment Operations
export const addComment = async (postId, userId, userName, text) => {
  try {
    const postRef = doc(db, 'posts', postId);
    const postSnap = await getDoc(postRef);

    if (postSnap.exists()) {
      const currentComments = postSnap.data().comments || [];
      const newComment = {
        id: Date.now().toString(),
        userId,
        userName,
        text,
        createdAt: Timestamp.now()
      };

      await updateDoc(postRef, {
        comments: [...currentComments, newComment]
      });
      return { success: true, comment: newComment };
    }
    return { success: false, error: 'Post not found' };
  } catch (error) {
    console.error('Error adding comment:', error);
    return { success: false, error: error.message };
  }
};

// SOS Operations
export const createSOSAlert = async (sosData) => {
  try {
    const docRef = await addDoc(collection(db, 'sos'), {
      ...sosData,
      status: 'active',
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error creating SOS alert:', error);
    return { success: false, error: error.message };
  }
};

export const getActiveSOSAlerts = async () => {
  try {
    const q = query(
      collection(db, 'sos'),
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const alerts = [];
    querySnapshot.forEach((doc) => {
      alerts.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: alerts };
  } catch (error) {
    console.error('Error getting SOS alerts:', error);
    return { success: false, error: error.message };
  }
};

export const resolveSOSAlert = async (sosId, resolverId, notes) => {
  try {
    await updateDoc(doc(db, 'sos', sosId), {
      status: 'resolved',
      resolverId,
      resolvedAt: serverTimestamp(),
      notes: notes || ''
    });
    return { success: true };
  } catch (error) {
    console.error('Error resolving SOS alert:', error);
    return { success: false, error: error.message };
  }
};

// Real-time SOS listener
export const subscribeToActiveSOSAlerts = (callback) => {
  const q = query(
    collection(db, 'sos'),
    where('status', '==', 'active'),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const alerts = [];
    snapshot.forEach((doc) => {
      alerts.push({ id: doc.id, ...doc.data() });
    });
    callback(alerts);
  });
};

// Chat Operations
export const getOrCreateChat = async (user1Id, user2Id) => {
  try {
    const participants = [user1Id, user2Id].sort();

    // Check if chat exists
    const q = query(
      collection(db, 'chats'),
      where('participants', '==', participants)
    );
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const chatDoc = querySnapshot.docs[0];
      return { success: true, chatId: chatDoc.id, data: chatDoc.data() };
    }

    // Create new chat
    const docRef = await addDoc(collection(db, 'chats'), {
      participants,
      lastMessage: '',
      lastMessageTime: serverTimestamp(),
      createdAt: serverTimestamp()
    });

    return { success: true, chatId: docRef.id, isNew: true };
  } catch (error) {
    console.error('Error getting/creating chat:', error);
    return { success: false, error: error.message };
  }
};

export const getUserChats = async (userId) => {
  try {
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', userId)
    );
    const querySnapshot = await getDocs(q);
    const chats = [];
    querySnapshot.forEach((doc) => {
      chats.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: chats };
  } catch (error) {
    console.error('Error getting user chats:', error);
    return { success: false, error: error.message };
  }
};

export const sendMessage = async (chatId, senderId, message) => {
  try {
    // Add message to messages subcollection
    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderId,
      text: message.text,
      type: message.type || 'text',
      imageUrl: message.imageUrl || null,
      timestamp: serverTimestamp()
    });

    // Update chat's last message
    await updateDoc(doc(db, 'chats', chatId), {
      lastMessage: message.text || 'Image',
      lastMessageTime: serverTimestamp()
    });

    return { success: true };
  } catch (error) {
    console.error('Error sending message:', error);
    return { success: false, error: error.message };
  }
};

// Real-time message listener
export const subscribeToMessages = (chatId, callback) => {
  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('timestamp', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const messages = [];
    snapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() });
    });
    callback(messages);
  });
};

// Real-time chat list listener
export const subscribeToUserChats = (userId, callback) => {
  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', userId)
  );

  return onSnapshot(q, (snapshot) => {
    const chats = [];
    snapshot.forEach((doc) => {
      chats.push({ id: doc.id, ...doc.data() });
    });
    callback(chats);
  });
};

// Notification Operations
export const createNotification = async (userId, notification) => {
  try {
    await addDoc(collection(db, 'notifications'), {
      userId,
      ...notification,
      read: false,
      createdAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error creating notification:', error);
    return { success: false, error: error.message };
  }
};

export const getUserNotifications = async (userId) => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const notifications = [];
    querySnapshot.forEach((doc) => {
      notifications.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: notifications };
  } catch (error) {
    console.error('Error getting notifications:', error);
    return { success: false, error: error.message };
  }
};

export const markNotificationAsRead = async (notificationId) => {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      read: true
    });
    return { success: true };
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return { success: false, error: error.message };
  }
};

// Real-time notification listener
export const subscribeToNotifications = (userId, callback) => {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const notifications = [];
    snapshot.forEach((doc) => {
      notifications.push({ id: doc.id, ...doc.data() });
    });
    callback(notifications);
  });
};
