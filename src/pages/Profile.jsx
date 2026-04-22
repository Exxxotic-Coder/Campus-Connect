import { useState } from 'react';
import { User, Mail, Building, Hash, Briefcase, Edit } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateUserDocument } from '../services/firestore';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';

const Profile = () => {
  const { userProfile, fetchUserProfile, currentUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: userProfile?.name || '',
    collegeName: userProfile?.collegeName || '',
  });

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    
    const result = await updateUserDocument(currentUser.uid, {
      name: formData.name,
      collegeName: formData.collegeName,
    });

    if (result.success) {
      await fetchUserProfile(currentUser.uid);
      setEditing(false);
    }

    setSaving(false);
  };

  const handleCancel = () => {
    setFormData({
      name: userProfile.name,
      collegeName: userProfile.collegeName,
    });
    setEditing(false);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-6 space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>

          <Card>
            <div className="space-y-6">
              {/* Profile Header */}
              <div className="flex items-center gap-4 pb-6 border-b">
                <div className="w-20 h-20 bg-primary text-white rounded-full flex items-center justify-center text-3xl font-bold">
                  {userProfile?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{userProfile?.name}</h2>
                  <p className="text-gray-600">
                    {userProfile?.role === 'admin' ? 'Admin' : 'Student'}
                  </p>
                </div>
              </div>

              {/* Profile Information */}
              {editing ? (
                <div className="space-y-4">
                  <Input
                    label="Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    icon={User}
                  />
                  <Input
                    label="College Name"
                    name="collegeName"
                    value={formData.collegeName}
                    onChange={handleChange}
                    icon={Building}
                  />

                  <div className="flex gap-3 pt-4">
                    <Button
                      variant="secondary"
                      fullWidth
                      onClick={handleCancel}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      fullWidth
                      onClick={handleSave}
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Mail size={20} className="text-gray-600" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium text-gray-900">{userProfile?.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Building size={20} className="text-gray-600" />
                    <div>
                      <p className="text-sm text-gray-600">College</p>
                      <p className="font-medium text-gray-900">{userProfile?.collegeName}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Hash size={20} className="text-gray-600" />
                    <div>
                      <p className="text-sm text-gray-600">Roll Number</p>
                      <p className="font-medium text-gray-900">{userProfile?.rollNumber}</p>
                    </div>
                  </div>

                  {userProfile?.designation && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <Briefcase size={20} className="text-gray-600" />
                      <div>
                        <p className="text-sm text-gray-600">Designation</p>
                        <p className="font-medium text-gray-900">{userProfile.designation}</p>
                      </div>
                    </div>
                  )}

                  {userProfile?.role === 'admin' && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>Status:</strong> {userProfile.isAdminApproved ? 'Approved' : 'Pending Approval'}
                      </p>
                    </div>
                  )}

                  <Button
                    variant="primary"
                    fullWidth
                    icon={Edit}
                    onClick={() => setEditing(true)}
                  >
                    Edit Profile
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Profile;
