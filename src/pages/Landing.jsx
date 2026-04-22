import { useNavigate } from 'react-router-dom';
import { ShieldAlert, GraduationCap, MapPin, MessageSquare, ArrowRight, Wallet } from 'lucide-react';
import Button from '../components/Button';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-primary selection:text-white overflow-hidden">
      {/* Navbar Minimal */}
      <nav className="container mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GraduationCap className="text-primary w-8 h-8" />
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-primary">
            Campus Connect
          </span>
        </div>
        <div className="flex gap-4">
          <Button variant="ghost" onClick={() => navigate('/login')} className="hidden sm:flex">
            Sign In
          </Button>
          <Button variant="primary" onClick={() => navigate('/signup')}>
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 mt-16 md:mt-24 mb-32 text-center relative">
        {/* Background Gradients */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-300 opacity-20 blur-[120px] rounded-full pointer-events-none -z-10" />
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight max-w-4xl mx-auto">
          Your Campus Life, <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
            Streamlined & Safe
          </span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10">
          The ultimate platform for college students. Share rides, split bills, find resources, and stay secure with our real-time 1-tap SOS system.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button 
            className="px-8 py-4 text-lg rounded-full shadow-lg shadow-blue-500/30 font-semibold"
            onClick={() => navigate('/signup')}
          >
            Join Your Campus <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
          <Button 
            variant="outline" 
            className="px-8 py-4 text-lg rounded-full font-semibold bg-white"
            onClick={() => navigate('/login')}
          >
            I already have an account
          </Button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-white py-24 border-t border-slate-100">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need in one place</h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Built specifically for the chaotic, wonderful reality of college living.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Feature 1 */}
            <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 rounded-2xl bg-red-50 text-emergency flex items-center justify-center mb-6 shadow-inner">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3">1-Tap SOS Security</h3>
              <p className="text-slate-600 leading-relaxed">
                Instantly share your precise GPS location with campus security and trusted admins if you feel unsafe.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-primary flex items-center justify-center mb-6 shadow-inner">
                <Wallet className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Split Bills seamlessly</h3>
              <p className="text-slate-600 leading-relaxed">
                Sharing a cab? Drop a post with your UPI Deep Link to get paid back instantly without switching apps.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 shadow-inner">
                <MessageSquare className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Real-time Chatting</h3>
              <p className="text-slate-600 leading-relaxed">
                Connect with peers directly via our integrated real-time chat to coordinate meetups or ask questions safely.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Minimal */}
      <footer className="border-t border-slate-200 bg-slate-50 py-10 text-center">
        <p className="text-slate-500 font-medium">
          © {new Date().getFullYear()} Campus Connect. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Landing;
