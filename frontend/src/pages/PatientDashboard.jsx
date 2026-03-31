import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { userAPI, appointmentAPI } from '../services/api';
import { AuthContext } from '../contexts/AuthContext';
import { 
  PlusCircle, 
  MessageSquare, 
  Bell, 
  History,
  UserCircle,
  Stethoscope,
  Calendar,
  Search,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

const PatientDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const { data } = await userAPI.getDoctors();
      // Show only top 3 featured
      setDoctors(data.slice(0, 3));
    } catch (err) {
      console.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  const actionCards = [
    {
      title: 'Active Consultations',
      description: 'Continue your ongoing conversations.',
      icon: MessageSquare,
      color: 'bg-blue-50 text-blue-600',
      onClick: () => navigate('/consultations')
    },
    {
      title: 'Medicine Schedule',
      description: 'View and manage your medicine intake.',
      icon: Bell,
      color: 'bg-amber-50 text-amber-600',
      onClick: () => navigate('/reminders')
    },
    {
      title: 'Medical History',
      description: 'Review your past consultations.',
      icon: History,
      color: 'bg-emerald-50 text-emerald-600',
      onClick: () => navigate('/history')
    }
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto w-full max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex justify-between items-center pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Welcome, {user?.name || 'Patient'}</h1>
          <p className="text-slate-500 mt-1">Book an appointment or manage your health records.</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="p-2 text-slate-400 hover:text-primary-600 bg-white rounded-full border border-slate-200 shadow-sm relative transition-colors">
            <Bell size={20} />
          </button>
          <div className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm cursor-pointer hover:bg-slate-50 transition">
            <UserCircle size={24} className="text-slate-400" />
            <span className="font-medium text-sm text-slate-700 hidden sm:block">My Profile</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {actionCards.map((card, idx) => (
              <div 
                key={idx} 
                onClick={card.onClick}
                className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center space-x-4 hover:shadow-md transition cursor-pointer hover:-translate-y-1"
              >
                <div className={`${card.color} p-4 rounded-full`}>
                  <card.icon size={28} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">{card.title}</h3>
                  <p className="text-slate-500 text-xs mt-1">{card.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="p-6 border-b border-slate-100 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 flex items-center">
                    <Stethoscope className="mr-2 text-primary-600" size={24} /> 
                    Find a Doctor
                  </h2>
                  <p className="text-slate-500 text-sm mt-1">Search through verified medical professionals to book an appointment.</p>
                </div>
                <button 
                  onClick={() => navigate('/search-doctors')}
                  className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-lg shadow-sm transition font-medium"
                >
                  <Search size={18} />
                  <span>Search All Doctors</span>
                </button>
             </div>
             
             <div className="p-6">
               <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Featured Specialists</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {doctors.length > 0 ? doctors.map(doc => (
                   <div key={doc.id} className="border border-slate-200 rounded-xl p-5 hover:border-primary-300 transition hover:shadow-md cursor-pointer" onClick={() => navigate(`/doctor-profile/${doc.id}`)}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="bg-primary-100 text-primary-700 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg">
                            {doc.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800">{doc.name}</h4>
                            <p className="text-primary-600 text-sm font-medium">{doc.doctor_profile?.specialty || 'General Practitioner'}</p>
                            <p className="text-slate-500 text-xs mt-0.5">{doc.doctor_profile?.experience_years ? `${doc.doctor_profile.experience_years} years exp.` : ''}</p>
                          </div>
                        </div>
                      </div>
                      <div className="w-full flex items-center justify-center space-x-2 bg-slate-50 text-primary-700 border border-slate-200 py-2 rounded-lg text-sm font-bold transition group-hover:bg-primary-50">
                         <span>View Profile & Book</span>
                         <ArrowRight size={16} />
                      </div>
                   </div>
                 )) : (
                   <div className="col-span-full py-12 text-center text-slate-500">
                      No featured doctors available at the moment.
                   </div>
                 )}
               </div>
             </div>
          </div>
        </>
      )}
    </div>
  );
};

export default PatientDashboard;
