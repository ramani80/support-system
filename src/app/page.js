'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Ticket,
  ClipboardList,
  Clock,
  ArrowRight,
  Star,
  CheckCircle,
  Zap,
  Shield,
  Users,
  TrendingUp,
  X
} from 'lucide-react';

// Utility function (if not included)
import { cn } from '@/lib/utils';

const LandingPage = () => {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user?.role === 'agent') router.push('/agent');
    else if (session?.user?.role === 'user') router.push('/user');
    else if (session?.user?.role === 'admin') router.push('/admin');
    else if (session?.user?.role === 'superadmin') router.push('/superadmin');
  }, [session]);

  const features = [
    {
      icon: <Ticket className="w-16 h-16 text-blue-500" />,
      title: 'Smart Ticket Management',
      description: 'Automatically categorize, prioritize, and route tickets to agents based on expertise and urgency with AI-powered intelligence.',
      color: 'blue',
      benefits: ['AI-powered categorization', 'Priority scoring', 'Auto-routing']
    },
    {
      icon: <ClipboardList className="w-16 h-16 text-emerald-500" />,
      title: 'Automated Assignment',
      description: 'Intelligently assign tickets by workload, skills, and availability for perfectly balanced distribution across your team.',
      color: 'emerald',
      benefits: ['Load balancing', 'Skill matching', 'Real-time availability']
    },
    {
      icon: <Clock className="w-16 h-16 text-amber-500" />,
      title: 'SLA Tracking',
      description: 'Monitor deadlines and SLAs with proactive escalations, automated notifications, and comprehensive compliance reporting.',
      color: 'amber',
      benefits: ['Deadline monitoring', 'Auto-escalation', 'Compliance reports']
    },
  ];

  const stats = [
    { icon: <TrendingUp className="w-8 h-8" />, value: '60%', label: 'Faster Resolution' },
    { icon: <Users className="w-8 h-8" />, value: '10K+', label: 'Happy Customers' },
    { icon: <Shield className="w-8 h-8" />, value: '99.9%', label: 'Uptime SLA' },
    { icon: <Zap className="w-8 h-8" />, value: '2min', label: 'Avg Response' },
  ];

  const testimonials = [
    {
      name: 'David Martinez',
      role: 'IT Director',
      company: 'GlobalTech Solutions',
      avatar: 'DM',
      comment: 'Our ticket resolution time improved by 60% within the first month. The automation features are absolutely game-changing for our support team.',
      rating: 5,
    },
    {
      name: 'Lisa Wang',
      role: 'Customer Success Manager',
      company: 'ServiceFirst Inc',
      avatar: 'LW',
      comment: 'The SLA tracking and reporting features help us maintain our service commitments consistently. Our customer satisfaction scores have never been higher.',
      rating: 5,
    },
    {
      name: 'Michael Chen',
      role: 'Support Team Lead',
      company: 'TechFlow Corp',
      avatar: 'MC',
      comment: 'The intelligent ticket routing has transformed how we handle support requests. Our agents are more productive and customers are happier.',
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen font-inter bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-100/50 relative overflow-hidden">
      
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 -left-40 w-80 h-80 bg-indigo-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-40 right-1/3 w-60 h-60 bg-emerald-400/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/90 border-b border-slate-200/60 shadow-sm backdrop-blur-xl">
        <div className="container mx-auto max-w-7xl">
          <div className="flex justify-between items-center py-5 px-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <Ticket className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 flex items-center">
                <span className="tracking-tight">TicketFlow</span>
                <span className="ml-2 text-blue-600 font-black text-2xl">Pro</span>
              </h1>
            </div>
            <div className="flex gap-3 items-center">
              <Dialog.Root>
                <Dialog.Trigger asChild>
                  <Button variant="ghost" className="text-slate-600 hover:text-blue-600 rounded-xl font-medium px-6 py-2 transition-all duration-200 hover:bg-blue-50">
                    Sign In
                  </Button>
                </Dialog.Trigger>
                <LoginModal />
              </Dialog.Root>

              <Dialog.Root>
                <Dialog.Trigger asChild>
                  <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold px-6 py-2 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200">
                    Start Free Trial
                  </Button>
                </Dialog.Trigger>
                <SignupModal />
              </Dialog.Root>
            </div>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="relative bg-gradient-to-b from-transparent via-white/50 to-white/80 border-b border-slate-200/60">
        <div className="container mx-auto max-w-7xl py-24 md:py-36 text-center px-4 relative z-10">
          <div className="inline-flex items-center bg-blue-50 text-blue-700 px-4 py-2 rounded-full font-medium mb-8 border border-blue-200">
            <Star className="w-4 h-4 mr-2 fill-current" />
            Trusted by 10,000+ support teams worldwide
          </div>
          
          <h2 className="text-6xl md:text-7xl font-black text-slate-900 mb-8 tracking-tight leading-tight">
            Professional
            <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Ticketing System
            </span>
          </h2>
          
          <p className="text-xl md:text-2xl text-slate-600 max-w-4xl mx-auto mb-12 leading-relaxed">
            Transform your customer support with <span className="text-blue-600 font-semibold">intelligent ticket management</span>, <span className="text-emerald-600 font-semibold">automated workflows</span>, and <span className="text-indigo-600 font-semibold">actionable analytics</span> that drive real results.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 mb-16 justify-center items-center">
            <Dialog.Root>
              <Dialog.Trigger asChild>
                <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold px-10 py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-3 text-lg">
                  Start 14-Day Free Trial 
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Dialog.Trigger>
              <SignupModal />
            </Dialog.Root>

            <Button
              size="lg"
              variant="outline"
              onClick={() => router.push('/demo')}
              className="border-2 border-slate-300 hover:border-blue-500 bg-white/80 backdrop-blur rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 px-10 py-4 font-semibold text-lg"
            >
              Watch Demo
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl text-white mb-4 group-hover:scale-110 transition-transform duration-200">
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</div>
                <div className="text-slate-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="container mx-auto max-w-7xl py-28 px-4 relative z-10">
        <div className="text-center mb-20">
          <h3 className="text-5xl font-bold mb-6 text-slate-900">Powerful Features</h3>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Everything you need to deliver exceptional customer support, powered by cutting-edge automation and intelligence.
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {features.map((feature, index) => (
            <Card key={index} className="group p-10 bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-slate-200/60 hover:border-blue-300 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden">
              {/* Gradient background on hover */}
              <div className={cn(
                "absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-3xl",
                feature.color === 'blue' && "bg-gradient-to-br from-blue-400 to-indigo-500",
                feature.color === 'emerald' && "bg-gradient-to-br from-emerald-400 to-teal-500",
                feature.color === 'amber' && "bg-gradient-to-br from-amber-400 to-orange-500"
              )}></div>
              
              <div className="relative z-10">
                <div className="mb-8 flex justify-center group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h4 className="text-2xl font-bold mb-4 group-hover:text-blue-600 transition-colors duration-300">
                  {feature.title}
                </h4>
                <p className="text-slate-600 mb-6 leading-relaxed">
                  {feature.description}
                </p>
                <div className="space-y-2">
                  {feature.benefits.map((benefit, i) => (
                    <div key={i} className="flex items-center text-sm text-slate-500">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 flex-shrink-0" />
                      {benefit}
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 py-28 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-indigo-400/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="container mx-auto max-w-7xl px-4 relative z-10">
          <div className="text-center mb-20">
            <h3 className="text-5xl font-bold mb-6 text-white">Customer Success Stories</h3>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto">
              See how leading companies are transforming their support operations with TicketFlow Pro.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="p-8 rounded-3xl bg-white/10 backdrop-blur border border-white/20 hover:bg-white/15 hover:border-white/30 transition-all duration-300 hover:scale-105">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center text-white font-bold text-lg">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-white text-lg">{testimonial.name}</div>
                    <div className="text-slate-300 text-sm">{testimonial.role}</div>
                    <div className="text-blue-300 text-sm font-medium">{testimonial.company}</div>
                  </div>
                </div>
                
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                
                <p className="text-slate-200 leading-relaxed italic">
                  "{testimonial.comment}"
                </p>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 py-28 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" 
             style={{
               backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
             }}></div>
        
        <div className="container mx-auto max-w-4xl text-center px-4 relative z-10">
          <h3 className="text-5xl font-bold text-white mb-8">
            Ready to Transform Your Support?
          </h3>
          <p className="text-xl text-blue-100 mb-12 max-w-2xl mx-auto">
            Join thousands of companies already delivering exceptional customer experiences with TicketFlow Pro.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Dialog.Root>
              <Dialog.Trigger asChild>
                <Button size="lg" className="bg-white text-blue-600 hover:bg-slate-50 font-bold px-10 py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 text-lg">
                  Get Started Free
                </Button>
              </Dialog.Trigger>
              <SignupModal />
            </Dialog.Root>
            
            <div className="text-blue-100 text-sm">
              ✓ 14-day free trial &nbsp;&nbsp; ✓ No credit card required &nbsp;&nbsp; ✓ Setup in 5 minutes
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;

const LoginModal = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await signIn('credentials', {
      redirect: false,
      email,
      password,
    });
    setLoading(false);
    if (!res.ok) setError('Invalid credentials');
    else window.location.reload();
  };

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] bg-white p-8 rounded-3xl shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
        <div className="flex items-center justify-between mb-6">
          <Dialog.Title className="text-2xl font-bold text-slate-900">Welcome Back</Dialog.Title>
          <Dialog.Close asChild>
            <Button variant="ghost" size="sm" className="rounded-full p-2 hover:bg-slate-100">
              <X className="w-5 h-5" />
            </Button>
          </Dialog.Close>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="login_email" className="block text-slate-700 font-semibold text-sm">Email Address</label>
            <input
              id="login_email"
              type="email"
              autoFocus
              autoComplete="username"
              placeholder="you@company.com"
              className="w-full border border-slate-300 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="login_pw" className="block text-slate-700 font-semibold text-sm">Password</label>
            <input
              id="login_pw"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full border border-slate-300 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 font-semibold rounded-xl hover:shadow-lg transition-all duration-200 disabled:opacity-50"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  );
};

const SignupModal = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

const handleSignup = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }

    if (!res.ok) {
      setError(data.message || 'Something went wrong');
    } else {
      alert('Registration successful, please log in.');
      document.querySelector('button[aria-label="Close"]')?.click();
    }
  } catch (err) {
    console.error(err);
    setError('Failed to register. Please try again.');
  } finally {
    setLoading(false);
  }
};



  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] bg-white p-8 rounded-3xl shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
        <div className="flex items-center justify-between mb-6">
          <Dialog.Title className="text-2xl font-bold text-slate-900">Start Your Free Trial</Dialog.Title>
          <Dialog.Close asChild>
            <Button variant="ghost" size="sm" className="rounded-full p-2 hover:bg-slate-100">
              <X className="w-5 h-5" />
            </Button>
          </Dialog.Close>
        </div>
        
        <form onSubmit={handleSignup} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="signup_name" className="block text-slate-700 font-semibold text-sm">Full Name</label>
            <input
              id="signup_name"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              className="w-full border border-slate-300 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="signup_email" className="block text-slate-700 font-semibold text-sm">Work Email</label>
            <input
              id="signup_email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className="w-full border border-slate-300 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="signup_pw" className="block text-slate-700 font-semibold text-sm">Password</label>
            <input
              id="signup_pw"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              className="w-full border border-slate-300 px-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 font-semibold rounded-xl hover:shadow-lg transition-all duration-200 disabled:opacity-50"
          >
            {loading ? 'Creating Account…' : 'Start Free Trial'}
          </button>
          <p className="text-center text-sm text-slate-500">
            14 days free • No credit card required
          </p>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  );
};