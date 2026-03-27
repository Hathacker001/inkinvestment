import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { KeyRound, Mail, Lock, Fingerprint, Shield, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface ValidationError {
  field: string;
  message: string;
}

const Login = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'credentials'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSplash, setShowSplash] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  const validateForm = (): boolean => {
    const errors: ValidationError[] = [];

    if (!email.trim()) {
      errors.push({ field: 'email', message: 'Email is required' });
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push({ field: 'email', message: 'Please enter a valid email address' });
    }

    if (!password) {
      errors.push({ field: 'password', message: 'Password is required' });
    } else if (password.length < 6) {
      errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      if (data?.session) {
        setShowSplash(true);

        // Send admin notification on login
        try {
          await supabase.functions.invoke('send-admin-notification', {
            body: {
              event: 'client_login',
              details: {
                email: email,
                userAgent: navigator.userAgent,
              },
            },
          });
        } catch (notificationError) {
          console.error('Failed to send notification:', notificationError);
        }

        setTimeout(() => {
          navigate('/dashboard');
        }, 2400);
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center overflow-hidden">
        {/* 3D spiral background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 animate-spiral opacity-10">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full border border-accent/20"
                style={{
                  width: `${200 + i * 150}px`,
                  height: `${200 + i * 150}px`,
                  top: '50%',
                  left: '50%',
                  transform: `translate(-50%, -50%) rotate(${i * 30}deg)`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 text-center animate-zoom-reveal">
          <h1 className="text-4xl md:text-6xl font-satoshi font-bold text-foreground mb-3">
            CRYPTO<span className="text-platinum">CAPITAL</span>
          </h1>
          <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground font-inter">Ventures Inc.</p>
          <div className="mt-8">
            <div className="w-8 h-8 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/3 left-1/3 w-[500px] h-[500px] rounded-full bg-secondary/20 blur-[150px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-10">
          <Link to="/" className="font-satoshi font-bold text-2xl text-foreground inline-block">
            CRYPTO<span className="text-platinum">CAPITAL</span>
          </Link>
          <p className="text-sm text-muted-foreground mt-2">Client Login Center</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-8">
          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-md flex gap-3">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  placeholder="you@email.com"
                  className="w-full bg-secondary border border-border rounded-md pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-shadow"
                  disabled={loading}
                  aria-label="Email address"
                />
              </div>
              {validationErrors.find((e) => e.field === 'email') && (
                <p className="text-xs text-destructive mt-2">
                  {validationErrors.find((e) => e.field === 'email')?.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="••••••••"
                  className="w-full bg-secondary border border-border rounded-md pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-shadow"
                  disabled={loading}
                  aria-label="Password"
                />
              </div>
              {validationErrors.find((e) => e.field === 'password') && (
                <p className="text-xs text-destructive mt-2">
                  {validationErrors.find((e) => e.field === 'password')?.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground py-3 rounded-md font-medium text-sm hover:opacity-90 transition-opacity active:scale-[0.97] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/20 border-t-primary-foreground rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Shield className="w-3.5 h-3.5" />
              <span>256-bit encrypted</span>
            </div>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Contact Security Team
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center overflow-hidden">
        {/* 3D spiral background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 animate-spiral opacity-10">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full border border-accent/20"
                style={{
                  width: `${200 + i * 150}px`,
                  height: `${200 + i * 150}px`,
                  top: '50%',
                  left: '50%',
                  transform: `translate(-50%, -50%) rotate(${i * 30}deg)`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 text-center animate-zoom-reveal">
          <h1 className="text-4xl md:text-6xl font-satoshi font-bold text-foreground mb-3">
            CRYPTO<span className="text-platinum">CAPITAL</span>
          </h1>
          <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground font-inter">Ventures Inc.</p>
          <div className="mt-8">
            <div className="w-8 h-8 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/3 left-1/3 w-[500px] h-[500px] rounded-full bg-secondary/20 blur-[150px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-10">
          <Link to="/" className="font-satoshi font-bold text-2xl text-foreground inline-block">
            CRYPTO<span className="text-platinum">CAPITAL</span>
          </Link>
          <p className="text-sm text-muted-foreground mt-2">Client Login Center</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-8">
          {/* Tab switcher */}
          <div className="flex gap-1 bg-secondary rounded-lg p-1 mb-8">
            <button
              onClick={() => setTab('passkey')}
              className={`flex-1 text-sm py-2 rounded-md transition-all duration-300 ${tab === 'passkey' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Fingerprint className="w-4 h-4 inline mr-1.5 -mt-0.5" />
              Passkey
            </button>
            <button
              onClick={() => setTab('credentials')}
              className={`flex-1 text-sm py-2 rounded-md transition-all duration-300 ${tab === 'credentials' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <KeyRound className="w-4 h-4 inline mr-1.5 -mt-0.5" />
              Credentials
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {tab === 'passkey' ? (
              <>
                <div>
                  <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Account ID</label>
                  <input
                    type="text"
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    placeholder="CC-XXXXXX"
                    className="w-full bg-secondary border border-border rounded-md px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-shadow"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Passcode</label>
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-secondary border border-border rounded-md px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-shadow"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground py-3 rounded-md font-medium text-sm hover:opacity-90 transition-opacity active:scale-[0.97] disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Fingerprint className="w-4 h-4" />
                  Sign in with Passkey
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@email.com"
                      className="w-full bg-secondary border border-border rounded-md pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-shadow"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-secondary border border-border rounded-md pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-shadow"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground py-3 rounded-md font-medium text-sm hover:opacity-90 transition-opacity active:scale-[0.97] disabled:opacity-50"
                >
                  Sign In
                </button>
              </>
            )}
          </form>

          <div className="mt-6 pt-6 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Shield className="w-3.5 h-3.5" />
              <span>256-bit encrypted</span>
            </div>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Contact Security Team
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
