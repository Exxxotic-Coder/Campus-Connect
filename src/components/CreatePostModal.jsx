import { useState } from 'react';
import { MapPin, Wallet, Image, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createPost } from '../services/firestore';
import { uploadImage } from '../services/storage';
import Modal from './Modal';
import Input from './Input';
import Button from './Button';

const CreatePostModal = ({ onClose, onPostCreated }) => {
  const [category, setCategory] = useState('travel');
  const [content, setContent] = useState('');
  const [upiId, setUpiId] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { currentUser, userProfile } = useAuth();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!content.trim()) {
      setError('Content is required');
      return;
    }

    setLoading(true);

    try {
      let imageUrl = null;

      // Upload image if selected
      if (imageFile) {
        const uploadResult = await uploadImage(imageFile, 'posts', currentUser.uid);
        if (uploadResult.success) {
          imageUrl = uploadResult.url;
        } else {
          setError(uploadResult.error);
          setLoading(false);
          return;
        }
      }

      // Create post
      const result = await createPost({
        category,
        content: content.trim(),
        upiId: upiId.trim() || null,
        imageUrl,
        authorId: currentUser.uid,
        authorName: userProfile.name,
      });

      if (result.success) {
        onPostCreated();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to create post');
    }

    setLoading(false);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Create New Post"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Category Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Post Category
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setCategory('travel')}
              className={`flex items-center justify-center gap-2 p-4 border-2 rounded-lg transition-all ${
                category === 'travel'
                  ? 'border-primary bg-blue-50 text-primary'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <MapPin size={20} />
              <span className="font-medium">Travel</span>
            </button>

            <button
              type="button"
              onClick={() => setCategory('resource')}
              className={`flex items-center justify-center gap-2 p-4 border-2 rounded-lg transition-all ${
                category === 'resource'
                  ? 'border-primary bg-blue-50 text-primary'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <Wallet size={20} />
              <span className="font-medium">Resource</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Content
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            rows={5}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            required
          />
        </div>

        {/* UPI ID (Optional) */}
        <Input
          label="UPI ID (Optional)"
          placeholder="yourname@upi"
          value={upiId}
          onChange={(e) => setUpiId(e.target.value)}
        />

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Image (Optional)
          </label>
          
          {imagePreview ? (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-64 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview(null);
                }}
                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary hover:bg-blue-50 transition-colors">
              <Image size={32} className="text-gray-400 mb-2" />
              <span className="text-sm text-gray-500">Click to upload image</span>
              <span className="text-xs text-gray-400 mt-1">Max 5MB</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Post'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreatePostModal;
