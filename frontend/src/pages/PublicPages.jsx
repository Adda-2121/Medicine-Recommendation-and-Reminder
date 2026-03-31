import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Activity } from 'lucide-react';

export const PublicLayout = () => (
  <div className="min-h-screen bg-slate-50 flex flex-col font-sans overflow-x-hidden">
    <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-2 text-primary-600">
          <Activity size={24} strokeWidth={2.5} />
          <span className="font-bold text-xl tracking-tight text-slate-800">HealthConnect</span>
        </Link>
        <nav className="hidden md:flex space-x-8">
          <Link to="/" className="text-slate-600 hover:text-primary-600 font-medium transition">Home</Link>
          <Link to="/features" className="text-slate-600 hover:text-primary-600 font-medium transition">Features</Link>
          <Link to="/about" className="text-slate-600 hover:text-primary-600 font-medium transition">About Us</Link>
          <Link to="/contact" className="text-slate-600 hover:text-primary-600 font-medium transition">Contact</Link>
        </nav>
        <div className="flex items-center space-x-4">
          <Link to="/login" className="text-slate-600 hover:text-primary-600 font-medium transition">Login</Link>
          <Link to="/register" className="bg-primary-600 text-white px-4 py-2 text-sm font-medium rounded-md hover:bg-primary-700 shadow-sm transition">Register</Link>
        </div>
      </div>
    </header>
    <main className="flex-1 flex flex-col">
      <Outlet />
    </main>
    <footer className="bg-slate-900 text-slate-400 py-8 text-center mt-auto">
      <p>&copy; {new Date().getFullYear()} HealthConnect. All rights reserved.</p>
    </footer>
  </div>
);

export const Landing = () => (
  <section className="min-h-[85vh] flex flex-col items-center justify-center text-center p-4 max-w-2xl mx-auto">
    <div className="bg-primary-100 p-4 rounded-full mb-6 mt-8">
      <Activity size={48} className="text-primary-600" />
    </div>
    <h1 className="text-5xl font-extrabold text-slate-800 mb-6 tracking-tight leading-tight">
      Modern Healthcare, <span className="text-primary-600">Simplified.</span>
    </h1>
    <p className="text-lg text-slate-600 mb-10 leading-relaxed">
      Connect with top doctors instantly, manage your medical history, and never miss a dose with intelligent medicine reminders.
    </p>
    <div className="flex space-x-4">
      <Link to="/register" className="bg-primary-600 text-white px-8 py-3 rounded-md shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition font-medium text-lg">
        Get Started Free
      </Link>
      <Link to="/login" className="bg-white text-slate-700 px-8 py-3 rounded-md shadow-md border border-slate-200 hover:bg-slate-50 transition font-medium text-lg">
        Sign In
      </Link>
    </div>
  </section>
);

export const Features = () => (
  <section className="py-24 bg-white flex-1 flex flex-col justify-center">
    <div className="container mx-auto px-4 max-w-5xl">
      <h2 className="text-4xl font-bold text-center text-slate-800 mb-12">Core Features</h2>
      <div className="grid md:grid-cols-3 gap-8">
        <div className="p-8 bg-slate-50 rounded-2xl text-center shadow-sm border border-slate-100 hover:shadow-md transition">
          <div className="w-16 h-16 bg-primary-100 text-primary-600 flex items-center justify-center rounded-full mx-auto mb-6 text-2xl font-bold">1</div>
          <h3 className="text-xl font-bold text-slate-800 mb-3">Find Doctors</h3>
          <p className="text-slate-600">Easily search and connect with qualified specialists near you.</p>
        </div>
        <div className="p-8 bg-slate-50 rounded-2xl text-center shadow-sm border border-slate-100 hover:shadow-md transition">
          <div className="w-16 h-16 bg-primary-100 text-primary-600 flex items-center justify-center rounded-full mx-auto mb-6 text-2xl font-bold">2</div>
          <h3 className="text-xl font-bold text-slate-800 mb-3">Live Consultations</h3>
          <p className="text-slate-600">Chat and consult with your doctors safely and securely.</p>
        </div>
        <div className="p-8 bg-slate-50 rounded-2xl text-center shadow-sm border border-slate-100 hover:shadow-md transition">
          <div className="w-16 h-16 bg-primary-100 text-primary-600 flex items-center justify-center rounded-full mx-auto mb-6 text-2xl font-bold">3</div>
          <h3 className="text-xl font-bold text-slate-800 mb-3">Smart Reminders</h3>
          <p className="text-slate-600">Never miss a dose with our intelligent medication tracking.</p>
        </div>
      </div>
    </div>
  </section>
);

export const About = () => (
  <section className="py-24 bg-slate-50 flex-1 flex flex-col justify-center">
    <div className="container mx-auto px-4 max-w-3xl text-center">
      <h2 className="text-4xl font-bold text-slate-800 mb-6">About Us</h2>
      <p className="text-lg text-slate-600 leading-relaxed mb-6">
        HealthConnect was founded with a simple mission: to make healthcare accessible, modern, and patient-centric. We bridge the gap between patients and healthcare providers by combining world-class technology with compassionate care.
      </p>
      <p className="text-lg text-slate-600 leading-relaxed">
        Our platform empowers you to take control of your medical history, seamlessly schedule consultations, and simplify your medication management.
      </p>
    </div>
  </section>
);

export const Contact = () => (
  <section className="py-24 bg-white flex-1 flex flex-col justify-center">
    <div className="container mx-auto px-4 max-w-3xl text-center">
      <h2 className="text-4xl font-bold text-slate-800 mb-6">Contact Support</h2>
      <p className="text-lg text-slate-600 mb-8">Have questions or need assistance with your account? We're here to help.</p>
      <a href="mailto:support@healthconnect.com" className="inline-block bg-primary-600 text-white px-8 py-3 rounded-md shadow-md hover:bg-primary-700 transition font-medium text-lg">
        Email Support
      </a>
    </div>
  </section>
);
