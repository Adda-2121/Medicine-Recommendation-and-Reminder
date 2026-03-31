import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentAPI, prescriptionAPI } from '../services/api';
import api from '../services/api'; // general api calls
import { AuthContext } from '../contexts/AuthContext';
import { 
  Users, 
  MessageSquare, 
  Clock, 
  CheckCircle,
  UserCircle,
  Bell,
  CalendarDays,
  Pill,
  Check,
  X
} from 'lucide-react';
import AvailabilityScheduler from '../components/doctor/AvailabilityScheduler';

const DoctorDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('appointments'); // appointments, consultations, prescriptions
  
  const [appointments, setAppointments] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Prescription Modal State
  const [prescriptionModal, setPrescriptionModal] = useState(null);
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [rxMeds, setRxMeds] = useState([{ name: '', dose: '', frequency: '', start_date: '', duration_days: 1 }]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [apptsRes, consRes] = await Promise.all([
        appointmentAPI.getAppointments().catch(() => ({ data: [] })),
        api.get('/consultations').catch(() => ({ data: [] }))
      ]);
      setAppointments(apptsRes.data || []);
      setConsultations(consRes.data || []);
    } catch (err) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAppointment = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      fetchData();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const submitPrescription = async (e) => {
    e.preventDefault();
    try {
      
      const payload = {
        patient_id: prescriptionModal.patient_id,
        consultation_id: prescriptionModal.consultation_id || null, // if strictly an appointment, may not have consultation
        diagnosis: rxDiagnosis,
        medicines: rxMeds.map(m => ({
          medicine_name: m.name,
          dose: m.dose,
          frequency: m.frequency,
          start_date: m.start_date || new Date().toISOString().split('T')[0],
          duration_days: parseInt(m.duration_days, 10),
          times_per_day: ["08:00", "20:00"] // default mocked timing
        }))
      };

      await prescriptionAPI.createPrescription(payload);
      alert('Prescription created successfully!');
      setPrescriptionModal(null);
      setRxDiagnosis('');
      setRxMeds([{ name: '', dose: '', frequency: '', start_date: '', duration_days: 1 }]);
    } catch (err) {
      alert('Failed to create prescription');
    }
  };

  const addMedField = () => {
    setRxMeds([...rxMeds, { name: '', dose: '', frequency: '', start_date: '', duration_days: 1 }]);
  };

  const updateMedField = (index, field, value) => {
    const newMeds = [...rxMeds];
    newMeds[index][field] = value;
    setRxMeds(newMeds);
  };

  const stats = {
    pendingAppts: appointments.filter(a => a.status === 'pending').length,
    activeChats: consultations.filter(c => c.status === 'in_progress').length,
    completedAppts: appointments.filter(a => a.status === 'completed').length,
  };

  const summaryCards = [
    { title: 'Pending Appointments', value: stats.pendingAppts, icon: CalendarDays, color: 'text-amber-600', bg: 'bg-amber-100' },
    { title: 'Active Chats', value: stats.activeChats, icon: MessageSquare, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Completed Appts', value: stats.completedAppts, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-12">
      {/* Top Header */}
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Dr. {user?.name || 'Doctor'}</h1>
          <p className="text-slate-500 mt-1 text-sm md:text-base">Your clinical overview and active cases.</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="p-2 text-slate-400 hover:text-primary-600 bg-white rounded-full border border-slate-200 shadow-sm relative transition-colors">
            <Bell size={20} />
          </button>
          <div className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm cursor-pointer hover:bg-slate-50 transition">
            <UserCircle size={24} className="text-slate-400" />
            <span className="font-medium text-sm text-slate-700 hidden sm:block">Profile</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-6 flex justify-center p-12">
           <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {summaryCards.map((card, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center hover:shadow-md transition">
                <div className={`${card.bg} ${card.color} p-4 rounded-full mr-4`}>
                  <card.icon size={24} />
                </div>
                <div>
                  <p className="text-slate-500 text-sm font-medium">{card.title}</p>
                  <h3 className="text-2xl font-bold text-slate-800">{card.value}</h3>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 mb-8">
            <div className="border-b border-slate-200 bg-slate-50 flex">
              <button 
                onClick={() => setActiveTab('appointments')}
                className={`flex-1 py-4 font-semibold text-sm focus:outline-none ${activeTab === 'appointments' ? 'text-primary-600 border-b-2 border-primary-600 bg-white' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Appointments
              </button>
              <button 
                onClick={() => setActiveTab('consultations')}
                className={`flex-1 py-4 font-semibold text-sm focus:outline-none ${activeTab === 'consultations' ? 'text-primary-600 border-b-2 border-primary-600 bg-white' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Active Cases
              </button>
              <button 
                onClick={() => setActiveTab('availability')}
                className={`flex-1 py-4 font-semibold text-sm focus:outline-none ${activeTab === 'availability' ? 'text-primary-600 border-b-2 border-primary-600 bg-white' : 'text-slate-500 hover:text-slate-700'}`}
              >
                My Schedule
              </button>
            </div>
            
            <div className="p-0">
               {activeTab === 'appointments' && (
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-white">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Patient Name</th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Date/Time</th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                          <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-100">
                        {appointments.length === 0 ? (
                           <tr><td colSpan="4" className="text-center py-8 text-slate-500">No appointments</td></tr>
                        ) : appointments.map(a => (
                          <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                             <td className="px-6 py-4 font-medium text-slate-900">{a.Patient?.name || 'Unknown'}</td>
                             <td className="px-6 py-4 text-slate-500">{a.appointment_date} at {a.appointment_time}</td>
                             <td className="px-6 py-4">
                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full capitalize
                                  ${a.status === 'completed' ? 'bg-green-100 text-green-800' : 
                                    a.status === 'confirmed' ? 'bg-blue-100 text-blue-800' : 
                                    'bg-amber-100 text-amber-800'}`}>
                                  {a.status}
                                </span>
                             </td>
                             <td className="px-6 py-4 text-right flex justify-end space-x-2">
                               {a.status === 'pending' && (
                                 <>
                                  <button onClick={() => handleUpdateAppointment(a.id, 'confirmed')} className="text-green-600 hover:bg-green-100 p-2 rounded-full"><Check size={18}/></button>
                                  <button onClick={() => handleUpdateAppointment(a.id, 'cancelled')} className="text-red-600 hover:bg-red-100 p-2 rounded-full"><X size={18}/></button>
                                 </>
                               )}
                               {a.status === 'confirmed' && (
                                  <button onClick={() => handleUpdateAppointment(a.id, 'completed')} className="text-blue-600 hover:bg-blue-100 px-3 py-1 rounded text-sm whitespace-nowrap">Mark Completed</button>
                               )}
                               <button 
                                 onClick={() => setPrescriptionModal({ patient_id: a.patient_id, name: a.Patient?.name })}
                                 className="text-primary-600 border border-primary-200 hover:bg-primary-50 px-3 py-1 rounded flex items-center text-sm"
                               >
                                 <Pill size={14} className="mr-1"/> Rx
                               </button>
                             </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                 </div>
               )}

               {activeTab === 'consultations' && (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                       <thead className="bg-white">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Patient Name</th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Created</th>
                          <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
                        </tr>
                       </thead>
                       <tbody className="bg-white divide-y divide-slate-100">
                         {consultations.length === 0 ? (
                           <tr><td colSpan="3" className="text-center py-8 text-slate-500">No active chats</td></tr>
                         ) : consultations.map(c => (
                           <tr key={c.id}>
                              <td className="px-6 py-4 font-medium text-slate-900">{c.Patient?.name || 'Unknown'}</td>
                              <td className="px-6 py-4 text-slate-500">{new Date(c.created_at).toLocaleDateString()}</td>
                              <td className="px-6 py-4 text-right flex justify-end space-x-2">
                                <button onClick={() => navigate(`/consultations?id=${c.id}`)} className="text-blue-600 border border-blue-200 hover:bg-blue-50 px-3 py-1 rounded flex items-center text-sm">
                                  <MessageSquare size={14} className="mr-1"/> Chat
                                </button>
                                <button onClick={() => setPrescriptionModal({ patient_id: c.patient_id, consultation_id: c.id, name: c.Patient?.name })} className="text-primary-600 border border-primary-200 hover:bg-primary-50 px-3 py-1 rounded flex items-center text-sm">
                                  <Pill size={14} className="mr-1"/> Rx
                                </button>
                               </td>
                           </tr>
                         ))}
                       </tbody>
                    </table>
                  </div>
               )}

               {activeTab === 'availability' && (
                  <div className="p-4 bg-slate-50 flex-1 h-full">
                     <AvailabilityScheduler />
                  </div>
               )}
            </div>
          </div>
        </>
      )}

      {/* Prescription Modal */}
      {prescriptionModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <h3 className="text-lg font-bold text-slate-800 flex items-center"><Pill className="text-primary-600 mr-2"/> Write Prescription</h3>
               <button onClick={() => setPrescriptionModal(null)} className="text-slate-400 hover:text-slate-600">✕</button>
             </div>
             
             <div className="p-6 overflow-y-auto flex-1">
                 <form id="rxForm" onSubmit={submitPrescription} className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Patient</label>
                      <input type="text" disabled value={prescriptionModal.name || 'Unknown'} className="w-full p-2 border border-slate-200 rounded-md bg-slate-50 text-slate-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Diagnosis / Notes</label>
                      <textarea required rows="3" className="w-full p-2 border border-slate-300 rounded-md focus:ring-primary-500" value={rxDiagnosis} onChange={e => setRxDiagnosis(e.target.value)} placeholder="Diagnosis details..."></textarea>
                    </div>

                    <div className="space-y-4">
                       <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                         <h4 className="font-semibold text-slate-800">Medicines</h4>
                         <button type="button" onClick={addMedField} className="text-sm text-primary-600 hover:underline">+ Add Medicine</button>
                       </div>
                       
                       {rxMeds.map((med, idx) => (
                         <div key={idx} className="bg-slate-50 p-4 rounded-lg border border-slate-200 grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                               <label className="text-xs text-slate-500 block mb-1">Medicine Name</label>
                               <input type="text" required className="w-full border-slate-300 rounded text-sm p-2" value={med.name} onChange={e => updateMedField(idx, 'name', e.target.value)} />
                            </div>
                            <div>
                               <label className="text-xs text-slate-500 block mb-1">Dose (e.g., 500mg, 1 tablet)</label>
                               <input type="text" required className="w-full border-slate-300 rounded text-sm p-2" value={med.dose} onChange={e => updateMedField(idx, 'dose', e.target.value)} />
                            </div>
                            <div>
                               <label className="text-xs text-slate-500 block mb-1">Frequency (e.g., Twice a day)</label>
                               <input type="text" required className="w-full border-slate-300 rounded text-sm p-2" value={med.frequency} onChange={e => updateMedField(idx, 'frequency', e.target.value)} />
                            </div>
                            <div>
                               <label className="text-xs text-slate-500 block mb-1">Start Date</label>
                               <input type="date" required className="w-full border-slate-300 rounded text-sm p-2" value={med.start_date} onChange={e => updateMedField(idx, 'start_date', e.target.value)} />
                            </div>
                            <div>
                               <label className="text-xs text-slate-500 block mb-1">Duration (Days)</label>
                               <input type="number" min="1" required className="w-full border-slate-300 rounded text-sm p-2" value={med.duration_days} onChange={e => updateMedField(idx, 'duration_days', e.target.value)} />
                            </div>
                         </div>
                       ))}
                    </div>
                 </form>
             </div>
             
             <div className="p-6 border-t border-slate-100 bg-white">
                <button type="submit" form="rxForm" className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 rounded-lg shadow-sm transition">
                  Save Prescription & Schedule Reminders
                </button>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
