import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Building, Hash, Briefcase, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    collegeName: '',
    rollNumber: '',
    role: 'student',
    designation: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (formData.role === 'admin' && !formData.designation) {
      setError('Designation is required for admin accounts');
      return;
    }

    setLoading(true);

    const result = await signup(formData.email, formData.password, {
      name: formData.name,
      role: formData.role,
      collegeName: formData.collegeName,
      rollNumber: formData.rollNumber,
      designation: formData.role === 'admin' ? formData.designation : null,
    });

    if (result.success) {
      if (formData.role === 'admin') {
        navigate('/pending-approval');
      } else {
        navigate('/feed');
      }
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">Campus Connect</h1>
          <p className="text-gray-600">Create your account</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <AlertCircle size={20} />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                name="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                icon={User}
                required
              />

              <Input
                label="Email"
                name="email"
                type="email"
                placeholder="your.email@example.com"
                value={formData.email}
                onChange={handleChange}
                icon={Mail}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Password"
                name="password"
                type="password"
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={handleChange}
                icon={Lock}
                required
              />

              <Input
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
                icon={Lock}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="College Name"
                name="collegeName"
                type="text"
                placeholder="ABC University"
                value={formData.collegeName}
                onChange={handleChange}
                icon={Building}
                required
              />

              <Input
                label="Roll Number"
                name="rollNumber"
                type="text"
                placeholder="2024001"
                value={formData.rollNumber}
                onChange={handleChange}
                icon={Hash}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Account Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className={`
                  flex items-center justify-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-all
                  ${formData.role === 'student' 
                    ? 'border-primary bg-blue-50 text-primary' 
                    : 'border-gray-300 hover:border-gray-400'}
                `}>
                  <input
                    type="radio"
                    name="role"
                    value="student"
                    checked={formData.role === 'student'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <User size={20} />
                  <span className="font-medium">Student</span>
                </label>

                <label className={`
                  flex items-center justify-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-all
                  ${formData.role === 'admin' 
                    ? 'border-primary bg-blue-50 text-primary' 
                    : 'border-gray-300 hover:border-gray-400'}
                `}>
                  <input
                    type="radio"
                    name="role"
                    value="admin"
                    checked={formData.role === 'admin'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <Briefcase size={20} />
                  <span className="font-medium">Admin</span>
                </label>
              </div>
            </div>

            {formData.role === 'admin' && (
              <Input
                label="Designation"
                name="designation"
                type="text"
                placeholder="e.g., Professor, Dean, HOD"
                value={formData.designation}
                onChange={handleChange}
                icon={Briefcase}
                required
              />
            )}

            {formData.role === 'admin' && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Admin accounts require approval before accessing admin features.
                </p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>

            <div className="text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary font-medium hover:underline">
                Sign in
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Signup;
