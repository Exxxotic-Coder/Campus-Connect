import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Send, Image as ImageIcon, ArrowLeft, User, Mic, Square } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  subscribeToUserChats,
  subscribeToMessages,
  sendMessage,
  getOrCreateChat,
  getUserDocument
} from '../services/firestore';
import { uploadChatFile } from '../services/storage';
import { formatTime } from '../utils/helpers';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Loading from '../components/Loading';

const Chat = () => {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [otherUser, setOtherUser] = useState(null);

  const messagesEndRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const { currentUser, userProfile } = useAuth();
  const location = useLocation();
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    // Subscribe to user chats
    const unsubscribe = subscribeToUserChats(currentUser.uid, (userChats) => {
      setChats(userChats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser.uid]);

  useEffect(() => {
    if (location.state?.chatId && chats.length > 0) {
      const chatToSelect = chats.find(c => c.id === location.state.chatId);
      if (chatToSelect) {
        setSelectedChat(chatToSelect);
        // Clean up state
        window.history.replaceState({}, document.title);
      }
    }
  }, [location.state, chats]);

  useEffect(() => {
    if (selectedChat) {
      // Subscribe to messages
      const unsubscribe = subscribeToMessages(selectedChat.id, (chatMessages) => {
        setMessages(chatMessages);
        scrollToBottom();
      });

      // Get other user info
      const otherUserId = selectedChat.participants.find(id => id !== currentUser.uid);
      if (otherUserId) {
        getUserDocument(otherUserId).then(result => {
          if (result.success) {
            setOtherUser(result.data);
          }
        });
      }

      return () => unsubscribe();
    }
  }, [selectedChat, currentUser.uid]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!messageText.trim() || !selectedChat || sending) return;

    setSending(true);

    const result = await sendMessage(selectedChat.id, currentUser.uid, {
      text: messageText.trim(),
      type: 'text'
    });

    if (result.success) {
      setMessageText('');
    }

    setSending(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedChat) return;

    try {
      setSending(true);
      console.log('Starting image upload...', file.name);

      const uploadResult = await uploadChatFile(file, selectedChat.id);
      console.log('Upload result:', uploadResult);

      if (uploadResult.success) {
        await sendMessage(selectedChat.id, currentUser.uid, {
          text: 'Image',
          type: 'image',
          imageUrl: uploadResult.url
        });
      } else {
        alert('Failed to upload image: ' + (uploadResult.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Handle image upload error:', error);
      alert('Error uploading image: ' + error.message);
    } finally {
      setSending(false);
      // Reset input value to allow selecting same file again
      e.target.value = '';
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await handleVoiceUpload(audioBlob);

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleVoiceUpload = async (audioBlob) => {
    if (!selectedChat) return;

    try {
      setSending(true);
      console.log('Starting voice upload...');

      const file = new File([audioBlob], "voice_message.webm", { type: "audio/webm" });
      const uploadResult = await uploadChatFile(file, selectedChat.id);
      console.log('Voice upload result:', uploadResult);

      if (uploadResult.success) {
        await sendMessage(selectedChat.id, currentUser.uid, {
          text: 'Voice Message',
          type: 'audio',
          audioUrl: uploadResult.url
        });
      } else {
        alert('Failed to send voice message: ' + (uploadResult.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Handle voice upload error:', error);
      alert('Error sending voice message: ' + error.message);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const ChatListItem = ({ chat }) => {
    const otherUserId = chat.participants.find(id => id !== currentUser.uid);
    const [otherUserData, setOtherUserData] = useState(null);

    useEffect(() => {
      getUserDocument(otherUserId).then(result => {
        if (result.success) {
          setOtherUserData(result.data);
        }
      });
    }, [otherUserId]);

    if (!otherUserData) return null;

    return (
      <div
        onClick={() => setSelectedChat(chat)}
        className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${selectedChat?.id === chat.id ? 'bg-blue-50' : ''
          }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-semibold flex-shrink-0">
            {otherUserData.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">
              {otherUserData.name}
            </h3>
            <p className="text-sm text-gray-600 truncate">
              {chat.lastMessage || 'Start a conversation'}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const Message = ({ message }) => {
    const isOwn = message.senderId === currentUser.uid;

    return (
      <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
        <div className={`max-w-xs lg:max-w-md ${isOwn ? 'order-2' : 'order-1'}`}>
          <div className={`rounded-lg px-4 py-2 ${isOwn
            ? 'bg-primary text-white'
            : 'bg-gray-200 text-gray-900'
            }`}>
            {message.type === 'image' && message.imageUrl ? (
              <img
                src={message.imageUrl}
                alt="Shared"
                className="max-w-full rounded-lg mb-2"
              />
            ) : message.type === 'audio' && message.audioUrl ? (
              <audio controls src={message.audioUrl} className="max-w-full min-w-[200px]" />
            ) : (
              <p className="whitespace-pre-wrap break-words">{message.text}</p>
            )}
          </div>
          <p className={`text-xs text-gray-500 mt-1 ${isOwn ? 'text-right' : 'text-left'}`}>
            {message.timestamp && formatTime(message.timestamp)}
          </p>
        </div>
      </div>
    );
  };

  if (loading) {
    return <Loading fullScreen message="Loading chats..." />;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 flex overflow-hidden">
        {/* Chat List */}
        <div className={`w-full md:w-80 bg-white border-r overflow-y-auto ${selectedChat ? 'hidden md:block' : 'block'
          }`}>
          <div className="p-4 border-b">
            <h2 className="text-xl font-bold text-gray-900">Messages</h2>
          </div>

          {chats.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p>No conversations yet</p>
            </div>
          ) : (
            chats.map(chat => (
              <ChatListItem key={chat.id} chat={chat} />
            ))
          )}
        </div>

        {/* Chat Window */}
        <div className={`flex-1 flex flex-col bg-white ${selectedChat ? 'flex' : 'hidden md:flex'
          }`}>
          {selectedChat ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b flex items-center gap-3">
                <button
                  onClick={() => setSelectedChat(null)}
                  className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ArrowLeft size={20} />
                </button>
                {otherUser && (
                  <>
                    <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-semibold">
                      {otherUser.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{otherUser.name}</h3>
                      <p className="text-sm text-gray-600">{otherUser.email}</p>
                    </div>
                  </>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                {messages.map(message => (
                  <Message key={message.id} message={message} />
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t bg-white">
                <div className="flex gap-2">
                  <label className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer">
                    <ImageIcon size={24} className="text-gray-600" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>

                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`p-2 rounded-lg transition-colors ${isRecording ? 'bg-red-100 text-red-600' : 'hover:bg-gray-100 text-gray-600'
                      }`}
                  >
                    {isRecording ? <Square size={24} /> : <Mic size={24} />}
                  </button>

                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    disabled={sending}
                  />

                  <Button
                    onClick={handleSend}
                    disabled={!messageText.trim() || sending}
                    icon={Send}
                  >
                    Send
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <User size={48} className="mx-auto mb-4 text-gray-400" />
                <p>Select a chat to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
