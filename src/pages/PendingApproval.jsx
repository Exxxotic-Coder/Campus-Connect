import { useNavigate } from 'react-router-dom';
import { Clock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Card from '../components/Card';

const PendingApproval = () => {
  const { logout, userProfile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="text-center">
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mb-4">
              <Clock size={32} className="text-yellow-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Approval Pending
            </h2>
            <p className="text-gray-600">
              Your admin account is waiting for approval
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800">
              <strong>What happens next?</strong>
              <br />
              A super admin will review your request and approve your account. 
              You'll receive an email notification once approved.
            </p>
          </div>

          {userProfile && (
            <div className="text-left bg-gray-50 rounded-lg p-4 mb-6 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-gray-700">Name:</span>
                <span className="text-gray-900">{userProfile.name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-gray-700">Email:</span>
                <span className="text-gray-900">{userProfile.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-gray-700">Designation:</span>
                <span className="text-gray-900">{userProfile.designation}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-gray-700">College:</span>
                <span className="text-gray-900">{userProfile.collegeName}</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Need help? Contact support at{' '}
              <a 
                href="mailto:support@campusconnect.com" 
                className="text-primary hover:underline inline-flex items-center gap-1"
              >
                <Mail size={14} />
                support@campusconnect.com
              </a>
            </p>

            <Button
              variant="secondary"
              fullWidth
              onClick={handleLogout}
            >
              Sign Out
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PendingApproval;
