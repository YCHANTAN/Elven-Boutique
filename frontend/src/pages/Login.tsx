import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { KeyRound, Mail, ArrowRight } from 'lucide-react';
import logo from '../assets/Elven-Boutique-Logo.png';
import BackButton from '../components/ui/BackButton';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const Login: React.FC = () => {
  const { login } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const from = (location.state as any)?.from?.pathname || '/admin';

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    setError(null);
    try {
      await login(values.email, values.password);
      success('Welcome Back!', 'Logged in successfully to Elven Boutique.');
      navigate(from, { replace: true });
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || 'Invalid credentials. Please try again.';
      setError(errMsg);
      toastError('Authentication Failed', errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-12"
    >
      <div className="mb-6">
        <BackButton to="/" label="Back to Shop" />
      </div>

      <div className="bg-white border border-secondary-dark rounded-2xl shadow-premium overflow-hidden grid grid-cols-1 md:grid-cols-2 min-h-[480px]">
        {/* Left Side: Symbolic Flower Banner */}
        <div className="relative min-h-[200px] sm:min-h-[240px] md:min-h-full bg-primary-dark overflow-hidden flex flex-col justify-end p-6 sm:p-8 text-white">
          <img
            src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80"
            alt="Elven Boutique Signature Rose"
            className="absolute inset-0 w-full h-full object-cover opacity-75 mix-blend-overlay scale-105 transition-transform duration-700 hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/95 via-primary-dark/50 to-transparent z-0"></div>

          <div className="relative z-10 space-y-3 sm:space-y-4">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full border border-white/20">
              <img src={logo} alt="Elven Boutique Logo" className="w-5 h-5 sm:w-6 sm:h-6 object-contain bg-white rounded-full p-1 shadow-sm" />
              <span className="text-[10px] sm:text-xs uppercase tracking-widest text-accent-light font-semibold">Elven Boutique</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif leading-tight">
              Nature’s Purest Elegance
            </h2>
            <p className="text-xs text-accent-light/90 font-light leading-relaxed">
              Step inside our botanical sanctuary. Access your management suite and manage bespoke floral arrangements.
            </p>
          </div>
        </div>

        {/* Right Side: Login Fill-Up Form */}
        <div className="p-6 sm:p-8 md:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-5 sm:space-y-6">
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold tracking-widest text-accent-dark">Portal Access</span>
              <h1 className="text-xl sm:text-2xl font-serif text-primary-dark">Sign In</h1>
              <p className="text-xs text-text-light font-light leading-relaxed">
                Enter your registered credentials below to access your account.
              </p>
            </div>

            {error && (
              <div className="bg-danger/10 border border-danger/20 text-danger text-xs px-4 py-3 rounded-xl font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="form-label">Email Address</label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-dark stroke-[1.8] pointer-events-none" />
                  <input
                    id="email"
                    type="email"
                    {...register('email')}
                    className="form-input !pl-10 text-xs sm:text-sm"
                    placeholder="admin@elvenboutique.com"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-danger mt-1.5 font-medium">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="form-label">Password</label>
                <div className="relative flex items-center">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-dark stroke-[1.8] pointer-events-none" />
                  <input
                    id="password"
                    type="password"
                    {...register('password')}
                    className="form-input !pl-10 text-xs sm:text-sm"
                    placeholder="••••••••"
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-danger mt-1.5 font-medium">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full flex flex-row items-center justify-center space-x-2 py-3 mt-2 text-xs sm:text-sm"
              >
                <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
                {!submitting && <ArrowRight className="w-4 h-4 shrink-0" />}
              </button>
            </form>
          </div>

          <div className="pt-4 border-t border-secondary-dark/60 text-center">
            <p className="text-[11px] text-text-light leading-relaxed">
              Default Admin: <span className="font-mono font-bold text-primary">admin@elvenboutique.com</span> / <span className="font-mono font-bold text-primary">admin123</span>
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Login;
