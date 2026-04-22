import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Upload image to Firebase Storage
 * @param {File} file - Image file to upload
 * @param {string} folder - Folder path (e.g., 'posts', 'chat', 'profile')
 * @param {string} id - Unique identifier for the file
 * @returns {Promise<{success: boolean, url?: string, error?: string}>}
 */
export const uploadImage = async (file, folder, id) => {
  try {
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return { success: false, error: 'Invalid file type. Only JPEG, PNG, and WEBP are allowed.' };
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return { success: false, error: 'File size exceeds 5MB limit.' };
    }

    // Create file reference
    const timestamp = Date.now();
    const fileName = `${id}_${timestamp}.${file.name.split('.').pop()}`;
    const storageRef = ref(storage, `${folder}/${fileName}`);

    // Upload file
    await uploadBytes(storageRef, file);

    // Get download URL
    const url = await getDownloadURL(storageRef);

    return { success: true, url };
  } catch (error) {
    console.error('Error uploading image:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Upload file for chat
 * @param {File} file - File to upload
 * @param {string} chatId - Chat ID
 * @returns {Promise<{success: boolean, url?: string, error?: string}>}
 */
export const uploadChatFile = async (file, chatId) => {
  try {
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    // Validate file size (10MB max for chat files)
    const maxSize = 10 * 1024 * 1024;
    console.log('Validating chat file:', file.name, 'Size:', file.size);
    if (file.size > maxSize) {
      console.warn('File size too large');
      return { success: false, error: 'File size exceeds 10MB limit.' };
    }

    // Create file reference
    const timestamp = Date.now();
    const fileName = `${timestamp}_${file.name}`;
    const storageRef = ref(storage, `chat/${chatId}/${fileName}`);

    // Upload file
    await uploadBytes(storageRef, file);

    // Get download URL
    const url = await getDownloadURL(storageRef);

    return { success: true, url };
  } catch (error) {
    console.error('Error uploading chat file:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Upload profile picture
 * @param {File} file - Image file
 * @param {string} userId - User ID
 * @returns {Promise<{success: boolean, url?: string, error?: string}>}
 */
export const uploadProfilePicture = async (file, userId) => {
  try {
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return { success: false, error: 'Invalid file type. Only JPEG, PNG, and WEBP are allowed.' };
    }

    // Validate file size (2MB max for profile pictures)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      return { success: false, error: 'File size exceeds 2MB limit.' };
    }

    // Create file reference
    const storageRef = ref(storage, `profile/${userId}/avatar.${file.name.split('.').pop()}`);

    // Upload file
    await uploadBytes(storageRef, file);

    // Get download URL
    const url = await getDownloadURL(storageRef);

    return { success: true, url };
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Delete file from Firebase Storage
 * @param {string} fileUrl - Full URL of the file to delete
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const deleteFile = async (fileUrl) => {
  try {
    if (!fileUrl) {
      return { success: false, error: 'No file URL provided' };
    }

    // Create reference from URL
    const fileRef = ref(storage, fileUrl);

    // Delete file
    await deleteObject(fileRef);

    return { success: true };
  } catch (error) {
    console.error('Error deleting file:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Compress image before upload
 * @param {File} file - Image file to compress
 * @param {number} maxWidth - Maximum width
 * @param {number} maxHeight - Maximum height
 * @param {number} quality - Compression quality (0-1)
 * @returns {Promise<File>}
 */
export const compressImage = (file, maxWidth = 1200, maxHeight = 1200, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;

      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            const compressedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          file.type,
          quality
        );
      };

      img.onerror = (error) => {
        reject(error);
      };
    };

    reader.onerror = (error) => {
      reject(error);
    };
  });
};
