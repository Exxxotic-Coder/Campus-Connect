import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, MapPin, Wallet, Heart, MessageCircle, Filter, AlertOctagon, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPosts, toggleLike, addComment, getOrCreateChat } from '../services/firestore';
import { openUPIPayment, formatTimestamp } from '../utils/helpers';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import CreatePostModal from '../components/CreatePostModal';
import SOSButton from '../components/SOSButton';

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [commentText, setCommentText] = useState('');

  const navigate = useNavigate();
  const { currentUser, userProfile, isStudent } = useAuth();

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    filterPosts();
  }, [posts, selectedCategory, searchQuery]);

  const fetchPosts = async () => {
    setLoading(true);
    const result = await getPosts();
    if (result.success) {
      setPosts(result.data);
    }
    setLoading(false);
  };

  const filterPosts = () => {
    let filtered = [...posts];

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(post => post.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(post =>
        post.content.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query)
      );
    }

    setFilteredPosts(filtered);
  };

  const handleLike = async (postId) => {
    const result = await toggleLike(postId, currentUser.uid);
    if (result.success) {
      // Update local state
      setPosts(prev => prev.map(post => {
        if (post.id === postId) {
          const likes = post.likes || [];
          const hasLiked = likes.includes(currentUser.uid);
          return {
            ...post,
            likes: hasLiked
              ? likes.filter(id => id !== currentUser.uid)
              : [...likes, currentUser.uid]
          };
        }
        return post;
      }));
    }
  };

  const handleComment = async () => {
    if (!commentText.trim() || !selectedPost) return;

    const result = await addComment(
      selectedPost.id,
      currentUser.uid,
      userProfile.name,
      commentText
    );

    if (result.success) {
      setCommentText('');
      // Update local state
      setPosts(prev => prev.map(post => {
        if (post.id === selectedPost.id) {
          return {
            ...post,
            comments: [...(post.comments || []), result.comment]
          };
        }
        return post;
      }));
      setSelectedPost(null);
    }
  };

  const handleChat = async (authorId) => {
    if (!currentUser || authorId === currentUser.uid) return;

    const result = await getOrCreateChat(currentUser.uid, authorId);
    if (result.success) {
      navigate('/chat', { state: { chatId: result.chatId } });
    }
  };

  const PostCard = ({ post }) => {
    const hasLiked = (post.likes || []).includes(currentUser.uid);
    const likeCount = (post.likes || []).length;
    const commentCount = (post.comments || []).length;

    return (
      <Card className="space-y-4">
        {/* Post Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-semibold">
              {post.authorName?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{post.authorName}</h3>
              <p className="text-sm text-gray-500">
                {post.createdAt && formatTimestamp(post.createdAt)}
              </p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${post.category === 'travel'
            ? 'bg-blue-100 text-blue-700'
            : 'bg-green-100 text-green-700'
            }`}>
            {post.category === 'travel' ? (
              <span className="flex items-center gap-1">
                <MapPin size={12} />
                Travel
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Wallet size={12} />
                Resource
              </span>
            )}
          </span>
        </div>

        {/* Post Content */}
        <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>

        {/* Post Image */}
        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt="Post"
            className="w-full rounded-lg max-h-96 object-cover"
          />
        )}

        {/* UPI Payment */}
        {post.upiId && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">UPI Payment</p>
                <p className="text-sm text-gray-600">{post.upiId}</p>
              </div>
              <Button
                variant="success"
                onClick={() => openUPIPayment(post.upiId, post.authorName, 1, post.content.slice(0, 50))}
              >
                Pay Now
              </Button>
            </div>
          </div>
        )}

        {/* Post Actions */}
        <div className="flex items-center gap-4 pt-4 border-t">
          <button
            onClick={() => handleLike(post.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${hasLiked
              ? 'text-red-600 bg-red-50'
              : 'text-gray-600 hover:bg-gray-100'
              }`}
          >
            <Heart size={20} fill={hasLiked ? 'currentColor' : 'none'} />
            <span className="text-sm font-medium">{likeCount}</span>
          </button>

          <button
            onClick={() => setSelectedPost(post)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <MessageCircle size={20} />
            <span className="text-sm font-medium">{commentCount}</span>
          </button>

          {post.authorId !== currentUser.uid && (
            <button
              onClick={() => handleChat(post.authorId)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <MessageSquare size={20} />
              <span className="text-sm font-medium">Chat</span>
            </button>
          )}
        </div>

        {/* Comments Preview */}
        {commentCount > 0 && (
          <div className="border-t pt-4 space-y-3">
            {(post.comments || []).slice(-2).map((comment) => (
              <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm font-medium text-gray-900">{comment.userName}</p>
                <p className="text-sm text-gray-700 mt-1">{comment.text}</p>
              </div>
            ))}
            {commentCount > 2 && (
              <button
                onClick={() => setSelectedPost(post)}
                className="text-sm text-primary hover:underline"
              >
                View all {commentCount} comments
              </button>
            )}
          </div>
        )}
      </Card>
    );
  };

  if (loading) {
    return <Loading fullScreen message="Loading feed..." />;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Feed</h1>
            {isStudent() && <SOSButton />}
          </div>

          {/* Search & Filter */}
          <div className="space-y-4">
            <Input
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={Search}
            />

            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === 'all' ? 'primary' : 'secondary'}
                onClick={() => setSelectedCategory('all')}
              >
                All Posts
              </Button>
              <Button
                variant={selectedCategory === 'travel' ? 'primary' : 'secondary'}
                onClick={() => setSelectedCategory('travel')}
                icon={MapPin}
              >
                Travel
              </Button>
              <Button
                variant={selectedCategory === 'resource' ? 'primary' : 'secondary'}
                onClick={() => setSelectedCategory('resource')}
                icon={Wallet}
              >
                Resources
              </Button>
            </div>
          </div>

          {/* Create Post Button */}
          {isStudent() && (
            <Button
              variant="primary"
              fullWidth
              icon={Plus}
              onClick={() => setShowCreateModal(true)}
            >
              Create New Post
            </Button>
          )}

          {/* Posts */}
          <div className="space-y-6">
            {filteredPosts.length === 0 ? (
              <Card className="text-center py-12">
                <p className="text-gray-500">No posts found</p>
              </Card>
            ) : (
              filteredPosts.map(post => (
                <PostCard key={post.id} post={post} />
              ))
            )}
          </div>
        </div>
      </main>

      {/* Create Post Modal */}
      {showCreateModal && (
        <CreatePostModal
          onClose={() => setShowCreateModal(false)}
          onPostCreated={() => {
            setShowCreateModal(false);
            fetchPosts();
          }}
        />
      )}

      {/* Comments Modal */}
      {selectedPost && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedPost(null)}
          title="Comments"
        >
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {(selectedPost.comments || []).map((comment) => (
              <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm font-medium text-gray-900">{comment.userName}</p>
                <p className="text-sm text-gray-700 mt-1">{comment.text}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatTimestamp(comment.createdAt)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            <Input
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <Button onClick={handleComment}>Post</Button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Feed;
