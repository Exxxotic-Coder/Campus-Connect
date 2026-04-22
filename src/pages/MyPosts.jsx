import { useState, useEffect } from 'react';
import { Edit, Trash2, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserPosts, deletePost } from '../services/firestore';
import { formatTimestamp } from '../utils/helpers';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import Loading from '../components/Loading';
import CreatePostModal from '../components/CreatePostModal';

const MyPosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const { currentUser } = useAuth();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    const result = await getUserPosts(currentUser.uid);
    if (result.success) {
      setPosts(result.data);
    }
    setLoading(false);
  };

  const handleDelete = async (postId) => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    setDeletingId(postId);
    const result = await deletePost(postId);
    
    if (result.success) {
      setPosts(prev => prev.filter(p => p.id !== postId));
    }
    
    setDeletingId(null);
  };

  const PostCard = ({ post }) => {
    return (
      <Card>
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              post.category === 'travel' 
                ? 'bg-blue-100 text-blue-700'
                : 'bg-green-100 text-green-700'
            }`}>
              {post.category}
            </span>
            <p className="text-sm text-gray-500">
              {formatTimestamp(post.createdAt)}
            </p>
          </div>

          <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>

          {post.imageUrl && (
            <img 
              src={post.imageUrl} 
              alt="Post" 
              className="w-full rounded-lg max-h-64 object-cover"
            />
          )}

          {post.upiId && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm font-medium text-gray-700">UPI: {post.upiId}</p>
            </div>
          )}

          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span>{(post.likes || []).length} likes</span>
            <span>{(post.comments || []).length} comments</span>
          </div>

          <div className="flex gap-2 pt-4 border-t">
            <Button
              variant="secondary"
              icon={Trash2}
              onClick={() => handleDelete(post.id)}
              disabled={deletingId === post.id}
            >
              {deletingId === post.id ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </div>
      </Card>
    );
  };

  if (loading) {
    return <Loading fullScreen message="Loading your posts..." />;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">My Posts</h1>
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => setShowCreateModal(true)}
            >
              New Post
            </Button>
          </div>

          {posts.length === 0 ? (
            <Card className="text-center py-12">
              <p className="text-gray-500 mb-4">You haven't created any posts yet</p>
              <Button
                variant="primary"
                icon={Plus}
                onClick={() => setShowCreateModal(true)}
              >
                Create Your First Post
              </Button>
            </Card>
          ) : (
            <div className="space-y-6">
              {posts.map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </main>

      {showCreateModal && (
        <CreatePostModal
          onClose={() => setShowCreateModal(false)}
          onPostCreated={() => {
            setShowCreateModal(false);
            fetchPosts();
          }}
        />
      )}
    </div>
  );
};

export default MyPosts;
