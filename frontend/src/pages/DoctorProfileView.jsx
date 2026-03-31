import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { User, MapPin, Star, Clock, FileText, Calendar, CheckCircle } from 'lucide-react';

const DoctorProfileView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctor();
  }, [id]);

  const fetchDoctor = async () => {
    try {
      const res = await api.get(`/users/doctors/${id}`);
      setDoctor(res.data);
    } catch (error) {
      console.error('Error fetching doctor details', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-slate-200">
        <p className="text-slate-500 text-lg">Doctor not found.</p>
        <button onClick={() => navigate('/search-doctors')} className="mt-4 text-primary-600 hover:underline">
          Back to Search
        </button>
      </div>
    );
  }

  const profile = doctor.doctor_profile || {};

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div className="bg-primary-600 h-32"></div>
        <div className="px-6 sm:px-10 pb-8 relative">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-16 sm:-mt-12 mb-6">
            <div className="w-32 h-32 rounded-full border-4 border-white bg-slate-100 flex items-center justify-center text-primary-600 font-bold text-5xl flex-shrink-0 shadow-sm relative">
              {doctor.name.charAt(0)}
              {doctor.is_verified && (
                <div className="absolute bottom-1 right-1 bg-green-500 rounded-full p-1 border-2 border-white" title="Verified Professional">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
            <div className="text-center sm:text-left flex-1">
              <h1 className="text-3xl font-bold text-slate-900">{doctor.name}</h1>
              <p className="text-xl text-primary-600 font-medium mt-1">{profile.specialty || 'General Practitioner'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 mt-8">
             <div className="flex items-center gap-3 text-slate-700">
               <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-slate-500" />
               </div>
               <div>
                 <p className="text-sm text-slate-500">Experience</p>
                 <p className="font-medium">{profile.experience_years || 5}+ Years</p>
               </div>
             </div>
             
             <div className="flex items-center gap-3 text-slate-700">
               <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-slate-500" />
               </div>
               <div>
                 <p className="text-sm text-slate-500">License Number</p>
                 <p className="font-medium">{profile.license_number || 'Confidential'}</p>
               </div>
             </div>
             
             <div className="flex items-center gap-3 text-slate-700">
               <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0">
                  <Star className="w-5 h-5 text-amber-400" />
               </div>
               <div>
                 <p className="text-sm text-slate-500">Rating</p>
                 <p className="font-medium">4.8 / 5.0 (120 Patient Reviews)</p>
               </div>
             </div>
             
             <div className="flex items-center gap-3 text-slate-700">
               <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-slate-500" />
               </div>
               <div>
                 <p className="text-sm text-slate-500">Languages</p>
                 <p className="font-medium">Amharic, English</p>
               </div>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8">
             <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-100 pb-4">About Doctor</h2>
             <p className="text-slate-600 leading-relaxed text-justify">
               Dr. {doctor.name.split(' ').pop()} is a highly qualified {profile.specialty || 'General Practitioner'} dedicated to providing compassionate and evidence-based care. With over {profile.experience_years || 5} years of clinical experience, they specialize in offering remote consultations, comprehensive diagnosis, and effective treatment plans tailored to each patient's unique needs.
             </p>
          </div>
        </div>

        <div className="lg:col-span-1">
           <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-6">
             <h3 className="font-bold text-lg text-slate-900 mb-2">Book an Appointment</h3>
             <p className="text-slate-500 text-sm mb-6">Schedule a telemedicine session to consult remotely.</p>
             
             <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 mb-6">
                 <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-600 text-sm">Consultation Fee</span>
                    <span className="font-bold text-slate-900">500 Birr</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-slate-600 text-sm">Duration</span>
                    <span className="font-semibold text-slate-800">30 minutes</span>
                 </div>
             </div>

             <button 
               onClick={() => navigate(`/book-appointment/${doctor.id}`)}
               className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-medium transition-colors"
             >
               <Calendar className="w-5 h-5" />
               Book Now
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfileView;
