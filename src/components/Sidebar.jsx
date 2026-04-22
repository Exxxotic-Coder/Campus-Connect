import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  FileText, 
  MessageCircle, 
  AlertCircle, 
  User, 
  LogOut,
  Menu,
  X,
  Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, isAdmin, isStudent, userProfile } = useAuth();

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      navigate('/login');
    }
  };

  const studentLinks = [
    { path: '/feed', label: 'Feed', icon: Home },
    { path: '/my-posts', label: 'My Posts', icon: FileText },
    { path: '/chat', label: 'Chat', icon: MessageCircle },
    { path: '/profile', label: 'Profile', icon: User },
  ];

  const adminLinks = [
    { path: '/feed', label: 'Feed', icon: Home },
    { path: '/admin/sos', label: 'SOS Alerts', icon: AlertCircle },
    { path: '/chat', label: 'All Chats', icon: MessageCircle },
    { path: '/profile', label: 'Profile', icon: User },
  ];

  const links = isAdmin() ? adminLinks : studentLinks;

  const NavLink = ({ to, icon: Icon, label, mobile = false }) => {
    const isActive = location.pathname === to;
    const baseClasses = `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      mobile ? 'text-base' : 'text-sm'
    }`;
    const activeClasses = isActive 
      ? 'bg-primary text-white' 
      : 'text-gray-700 hover:bg-gray-100';

    return (
      <Link
        to={to}
        className={`${baseClasses} ${activeClasses}`}
        onClick={() => mobile && setIsOpen(false)}
      >
        <Icon size={20} />
        <span className="font-medium">{label}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 bg-white border-r border-gray-200
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b">
            <h1 className="text-2xl font-bold text-primary">Campus Connect</h1>
            {userProfile && (
              <p className="text-sm text-gray-600 mt-1">
                {userProfile.role === 'admin' ? 'Admin Panel' : 'Student Portal'}
              </p>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                icon={link.icon}
                label={link.label}
                mobile={true}
              />
            ))}
          </nav>

          {/* User Info & Logout */}
          <div className="p-4 border-t space-y-3">
            {userProfile && (
              <div className="px-4 py-3 bg-gray-50 rounded-lg">
                <p className="font-medium text-gray-900">{userProfile.name}</p>
                <p className="text-sm text-gray-600">{userProfile.email}</p>
                {userProfile.rollNumber && (
                  <p className="text-xs text-gray-500 mt-1">
                    Roll: {userProfile.rollNumber}
                  </p>
                )}
              </div>
            )}
            <Button
              variant="secondary"
              fullWidth
              icon={LogOut}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
