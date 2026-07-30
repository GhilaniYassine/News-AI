import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ApiError } from '@/lib/api';

const topicsOptions = [
  'Tech', 'Finance', 'World', 'Health', 'Culture', 'Sports', 'Environment', 'Science'
];

const signupSchema = z
  .object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
    password: z.string().min(1, 'Password is required').min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    topics: z.array(z.string()).min(1, 'Please select at least one topic of interest'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SignupFormValues = z.infer<typeof signupSchema>;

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

function getPasswordStrength(password: string): number {
  if (!password) return 0;

  let strength = 0;
  if (password.length >= 6) strength += 1;
  if (password.length >= 8) strength += 1;
  if (/[A-Z]/.test(password)) strength += 1;
  if (/[0-9]/.test(password)) strength += 1;
  if (/[^A-Za-z0-9]/.test(password)) strength += 1;

  return Math.min(strength, 4);
}

const strengthColors = ['', 'bg-red-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

const Signup: React.FC = () => {
  useDocumentTitle('Create Account | PulseWave News AI');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { isAuthenticated, signup } = useAuth();
  const navigate = useNavigate();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', topics: [] },
  });

  const passwordStrength = getPasswordStrength(form.watch('password'));

  // Redirect if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (values: SignupFormValues) => {
    const trimmedName = values.name.trim();
    const [firstName, ...rest] = trimmedName.split(/\s+/);
    const lastName = rest.join(' ') || firstName;

    try {
      await signup(firstName, lastName, values.email, values.password, values.confirmPassword, values.topics);
      toast({
        title: "Welcome to PulseWave! 🎉",
        description: `Your account has been created successfully. Enjoy your personalized news experience!`,
      });
      navigate('/dashboard');
    } catch (error) {
      const fieldErrors = mapSignupError(error);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        form.setError(field as keyof SignupFormValues, { message });
      });
    }
  };

  return (
    <div className="w-full max-w-lg relative z-10">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-1.5 h-1.5 bg-accent-2/30 rounded-full animate-float"></div>
        <div className="absolute bottom-1/3 left-1/4 w-2 h-2 bg-accent/20 rounded-full animate-float" style={{ animationDelay: '1.5s' }}></div>
      </div>

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Create account</h1>
        <p className="text-text-muted">Join the future of news reading</p>
      </div>

      {/* Form Card */}
      <div className="glass-strong rounded-lg p-8 shadow-lg">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Enter your full name"
                      className="h-12"
                      disabled={form.formState.isSubmitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      className="h-12"
                      disabled={form.formState.isSubmitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create a password"
                        className="h-12 pr-12"
                        disabled={form.formState.isSubmitting}
                        {...field}
                      />
                    </FormControl>
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent transition-colors"
                      disabled={form.formState.isSubmitting}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {field.value && (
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
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Confirm your password"
                        className="h-12 pr-12"
                        disabled={form.formState.isSubmitting}
                        {...field}
                      />
                    </FormControl>
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent transition-colors"
                      disabled={form.formState.isSubmitting}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="topics"
              render={({ field }) => (
                <FormItem>
                  <fieldset className="border-0 p-0 m-0">
                    <legend className="block text-sm font-medium text-foreground mb-3 p-0">
                      Topics of Interest
                    </legend>
                    <div className="grid grid-cols-2 gap-2">
                      {topicsOptions.map((topic) => {
                        const isSelected = field.value.includes(topic);
                        return (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => {
                              field.onChange(
                                isSelected
                                  ? field.value.filter((t: string) => t !== topic)
                                  : [...field.value, topic],
                              );
                            }}
                            disabled={form.formState.isSubmitting}
                            aria-pressed={isSelected}
                            className={`p-3 rounded-md border text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                              isSelected
                                ? 'bg-accent/20 border-accent text-accent'
                                : 'bg-surface border-border text-text-muted hover:bg-surface/80 hover:border-accent/40'
                            }`}
                          >
                            {isSelected && <Check className="w-4 h-4" />}
                            {topic}
                          </button>
                        );
                      })}
                    </div>
                    <FormMessage />
                  </fieldset>
                </FormItem>
              )}
            />

            <Button
              type="submit"
              variant="hero"
              size="lg"
              className="w-full group"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                'Creating account...'
              ) : (
                <>
                  Create account
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>
        </Form>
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
  );
};

export default Signup;
