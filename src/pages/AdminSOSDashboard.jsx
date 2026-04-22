import { useState, useEffect } from 'react';
import { AlertOctagon, MapPin, Phone, Mail, User, Clock, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { subscribeToActiveSOSAlerts, resolveSOSAlert } from '../services/firestore';
import { formatTimestamp, getGoogleMapsLink } from '../utils/helpers';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Loading from '../components/Loading';

const AdminSOSDashboard = () => {
  const [alerts, setAlerts] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [resolving, setResolving] = useState(false);
  const [notes, setNotes] = useState('');

  const { currentUser } = useAuth();

  useEffect(() => {
    // Subscribe to real-time SOS alerts
    const unsubscribe = subscribeToActiveSOSAlerts((activeAlerts) => {
      setAlerts(activeAlerts);
    });

    return () => unsubscribe();
  }, []);

  const handleResolve = async () => {
    if (!selectedAlert) return;

    setResolving(true);
    const result = await resolveSOSAlert(selectedAlert.id, currentUser.uid, notes);

    if (result.success) {
      setSelectedAlert(null);
      setNotes('');
    }

    setResolving(false);
  };

  const AlertCard = ({ alert }) => {
    const timeSinceAlert = alert.createdAt 
      ? formatTimestamp(alert.createdAt)
      : 'Just now';

    return (
      <Card 
        className="border-l-4 border-red-500 hover:shadow-lg transition-shadow cursor-pointer"
        onClick={() => setSelectedAlert(alert)}
      >
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-full sos-pulse">
                <AlertOctagon size={24} className="text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{alert.senderName}</h3>
                <p className="text-sm text-gray-600">{timeSinceAlert}</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
              ACTIVE
            </span>
          </div>

          {/* Student Info */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-gray-700">
              <User size={16} />
              <span>Roll: {alert.rollNumber}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Mail size={16} />
              <span className="truncate">{alert.senderEmail}</span>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
            <MapPin size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900">Location</p>
              <p className="text-xs text-blue-700 mt-1">
                Lat: {alert.location.latitude.toFixed(6)}, 
                Lng: {alert.location.longitude.toFixed(6)}
              </p>
            </div>
            <a
              href={getGoogleMapsLink(alert.location.latitude, alert.location.longitude)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Open Map
            </a>
          </div>

          {/* Action Button */}
          <Button
            variant="success"
            fullWidth
            icon={Check}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedAlert(alert);
            }}
          >
            Mark as Resolved
          </Button>
        </div>
      </Card>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">SOS Alerts</h1>
              <p className="text-gray-600 mt-1">
                Monitor and respond to emergency alerts
              </p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-red-100 rounded-lg">
              <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
              <span className="font-semibold text-red-700">
                {alerts.length} Active Alert{alerts.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* Alerts */}
          {alerts.length === 0 ? (
            <Card className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <Check size={32} className="text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                All Clear
              </h3>
              <p className="text-gray-600">
                No active SOS alerts at the moment
              </p>
            </Card>
          ) : (
            <div className="grid gap-6">
              {alerts.map(alert => (
                <AlertCard key={alert.id} alert={alert} />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Resolve Modal */}
      {selectedAlert && (
        <Modal
          isOpen={true}
          onClose={() => !resolving && setSelectedAlert(null)}
          title="Resolve SOS Alert"
          size="lg"
        >
          <div className="space-y-4">
            {/* Alert Details */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Student</p>
                <p className="text-gray-900">{selectedAlert.senderName}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Roll Number</p>
                <p className="text-gray-900">{selectedAlert.rollNumber}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Email</p>
                <p className="text-gray-900">{selectedAlert.senderEmail}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Time</p>
                <p className="text-gray-900">
                  {selectedAlert.createdAt && formatTimestamp(selectedAlert.createdAt)}
                </p>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resolution Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes about how the alert was resolved..."
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="secondary"
                fullWidth
                onClick={() => setSelectedAlert(null)}
                disabled={resolving}
              >
                Cancel
              </Button>
              <Button
                variant="success"
                fullWidth
                onClick={handleResolve}
                disabled={resolving}
                icon={Check}
              >
                {resolving ? 'Resolving...' : 'Mark as Resolved'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminSOSDashboard;
