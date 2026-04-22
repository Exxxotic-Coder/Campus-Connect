import { useState } from 'react';
import { AlertOctagon, MapPin, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createSOSAlert } from '../services/firestore';
import { createNotification } from '../services/firestore';
import { getCurrentLocation } from '../utils/helpers';
import Button from './Button';
import Modal from './Modal';

const SOSButton = () => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const { currentUser, userProfile } = useAuth();

  const handleSOSClick = () => {
    setShowConfirm(true);
    setError('');
    setSuccess(false);
  };

  const sendSOS = async () => {
    setLoading(true);
    setError('');

    try {
      // Get current location
      const location = await getCurrentLocation();

      // Create SOS alert
      const result = await createSOSAlert({
        senderId: currentUser.uid,
        senderName: userProfile.name,
        senderEmail: userProfile.email,
        rollNumber: userProfile.rollNumber,
        collegeName: userProfile.collegeName,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
        },
      });

      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          setShowConfirm(false);
          setSuccess(false);
        }, 2000);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message || 'Failed to send SOS alert');
    }

    setLoading(false);
  };

  return (
    <>
      <Button
        variant="emergency"
        onClick={handleSOSClick}
        icon={AlertOctagon}
        className="sos-pulse shadow-lg"
      >
        SOS Emergency
      </Button>

      {showConfirm && (
        <Modal
          isOpen={true}
          onClose={() => !loading && setShowConfirm(false)}
          title="Emergency SOS Alert"
          size="md"
        >
          <div className="space-y-4">
            {success ? (
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                  <AlertOctagon size={32} className="text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  SOS Alert Sent!
                </h3>
                <p className="text-gray-600">
                  Campus admins have been notified of your emergency.
                  Help is on the way.
                </p>
              </div>
            ) : (
              <>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex gap-3">
                    <AlertOctagon size={24} className="text-red-600 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-red-900 mb-1">
                        Are you sure you want to send an SOS alert?
                      </h4>
                      <p className="text-sm text-red-700">
                        This will immediately notify all campus admins with your:
                      </p>
                      <ul className="text-sm text-red-700 mt-2 space-y-1 list-disc list-inside">
                        <li>Current location</li>
                        <li>Name and roll number</li>
                        <li>Contact information</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="text-blue-600 mt-0.5" />
                    <p className="text-sm text-blue-800">
                      Your location will be shared with campus security for your safety.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => setShowConfirm(false)}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="emergency"
                    fullWidth
                    onClick={sendSOS}
                    disabled={loading}
                    icon={loading ? Loader : AlertOctagon}
                  >
                    {loading ? 'Sending...' : 'Send SOS Alert'}
                  </Button>
                </div>
              </>
            )}
          </div>
        </Modal>
      )}
    </>
  );
};

export default SOSButton;
