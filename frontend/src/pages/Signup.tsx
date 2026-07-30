import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Waves, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ApiError } from '@/lib/api';

const topicsOptions = [
  'Tech', 'Finance', 'World', 'Health', 'Culture', 'Sports', 'Environment', 'Science'
];

// Maps DRF's serializer-side error keys to this form's local field names, so
// a rejection lands under the field the user actually needs to fix instead
// of always defaulting to email. `non_field_errors` is what DRF wraps
// Django's password_validation failures in (similarity/strength checks
// raised from RegisterSerializer.validate()) - here that's always about the
// password field, not a form-wide issue.
const BACKEND_FIELD_MAP: Record<string, string> = {
  password2: 'confirmPassword',
  preferred_categories: 'topics',
  non_field_errors: 'password',
};

function mapSignupError(error: unknown): Record<string, string> {
  if (error instanceof ApiError && error.data && typeof error.data === 'object') {
    const fieldEntries = Object.entries(error.data as Record<string, unknown>).filter(([key]) => key !== 'detail');
    if (fieldEntries.length > 0) {
      const [backendField, value] = fieldEntries[0];
      const message = Array.isArray(value) ? String(value[0]) : String(value);
      const field = BACKEND_FIELD_MAP[backendField] ?? backendField;
      return { [field]: message };
    }
  }
  return { email: error instanceof ApiError ? error.message : 'Failed to create account. Please try again.' };
}

const Signup: React.FC = () => {
  useDocumentTitle('Create Account | PulseWave News AI');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    topics: [] as string[],
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { isAuthenticated, signup } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (formData.topics.length === 0) {
      newErrors.topics = 'Please select at least one topic of interest';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    const trimmedName = formData.name.trim();
    const [firstName, ...rest] = trimmedName.split(/\s+/);
    const lastName = rest.join(' ') || firstName;

    try {
      await signup(firstName, lastName, formData.email, formData.password, formData.confirmPassword, formData.topics);
      toast({
        title: "Welcome to PulseWave! 🎉",
        description: `Your account has been created successfully. Enjoy your personalized news experience!`,
      });
      navigate('/dashboard');
    } catch (error) {
      setErrors(mapSignupError(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const toggleTopic = (topic: string) => {
    const updatedTopics = formData.topics.includes(topic)
      ? formData.topics.filter(t => t !== topic)
      : [...formData.topics, topic];
    handleInputChange('topics', updatedTopics);
  };

  const getPasswordStrength = () => {
    const password = formData.password;
    if (!password) return 0;
    
    let strength = 0;
    if (password.length >= 6) strength += 1;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    
    return Math.min(strength, 4);
  };

  const passwordStrength = getPasswordStrength();
  const strengthColors = ['', 'bg-red-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-1.5 h-1.5 bg-accent-2/30 rounded-full animate-float"></div>
        <div className="absolute bottom-1/3 left-1/4 w-2 h-2 bg-accent/20 rounded-full animate-float" style={{ animationDelay: '1.5s' }}></div>
      </div>

      <div className="w-full max-w-lg relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-2xl font-bold text-white hover:text-accent transition-colors mb-6">
            <Waves className="w-7 h-7 text-accent" />
            PulseWave
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Create account</h1>
          <p className="text-text-muted">Join the future of news reading</p>
        </div>

        {/* Form Card */}
        <div className="glass-strong rounded-lg p-8 shadow-lg">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Name Field */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-white mb-2">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className={`w-full h-12 px-4 bg-surface border rounded-md text-white placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all ${
                  errors.name ? 'border-destructive' : 'border-border'
                }`}
                placeholder="Enter your full name"
                disabled={isLoading}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              {errors.name && (
                <p id="name-error" className="mt-1 text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className={`w-full h-12 px-4 bg-surface border rounded-md text-white placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all ${
                  errors.email ? 'border-destructive' : 'border-border'
                }`}
                placeholder="Enter your email"
                disabled={isLoading}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <p id="email-error" className="mt-1 text-sm text-destructive">{errors.email}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className={`w-full h-12 px-4 pr-12 bg-surface border rounded-md text-white placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all ${
                    errors.password ? 'border-destructive' : 'border-border'
                  }`}
                  placeholder="Create a password"
                  disabled={isLoading}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-muted hover:text-accent transition-colors"
                  disabled={isLoading}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {formData.password && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {Array.from({ length: 4 }, (_, i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded ${
                          i < passwordStrength ? strengthColors[passwordStrength] : 'bg-surface'
                        } transition-colors`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-text-muted mt-1">
                    Password strength: {strengthLabels[passwordStrength]}
                  </p>
                </div>
              )}
              {errors.password && (
                <p id="password-error" className="mt-1 text-sm text-destructive">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-white mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className={`w-full h-12 px-4 pr-12 bg-surface border rounded-md text-white placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all ${
                    errors.confirmPassword ? 'border-destructive' : 'border-border'
                  }`}
                  placeholder="Confirm your password"
                  disabled={isLoading}
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-muted hover:text-accent transition-colors"
                  disabled={isLoading}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p id="confirmPassword-error" className="mt-1 text-sm text-destructive">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Topics Selection */}
            <fieldset className="border-0 p-0 m-0">
              <legend className="block text-sm font-medium text-white mb-3 p-0">
                Topics of Interest
              </legend>
              <div
                className="grid grid-cols-2 gap-2"
                aria-describedby={errors.topics ? 'topics-error' : undefined}
              >
                {topicsOptions.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    disabled={isLoading}
                    aria-pressed={formData.topics.includes(topic)}
                    className={`p-3 rounded-md border text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      formData.topics.includes(topic)
                        ? 'bg-accent/20 border-accent text-accent'
                        : 'bg-surface border-border text-text-muted hover:bg-surface/80 hover:border-accent/40'
                    }`}
                  >
                    {formData.topics.includes(topic) && <Check className="w-4 h-4" />}
                    {topic}
                  </button>
                ))}
              </div>
              {errors.topics && (
                <p id="topics-error" className="mt-1 text-sm text-destructive">{errors.topics}</p>
              )}
            </fieldset>

            {/* Submit Button */}
            <Button 
              type="submit" 
              variant="hero" 
              size="lg"
              className="w-full group" 
              disabled={isLoading}
            >
              {isLoading ? (
                'Creating account...'
              ) : (
                <>
                  Create account
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Sign In Link */}
        <div className="text-center mt-6">
          <p className="text-text-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-accent hover:text-accent-2 font-medium transition-colors">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;