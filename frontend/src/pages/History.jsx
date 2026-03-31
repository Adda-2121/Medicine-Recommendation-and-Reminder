import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { prescriptionAPI } from '../services/api';
import api from '../services/api'; 
import { History as HistoryIcon, FileText, Pill, Download, Calendar } from 'lucide-react';

const History = () => {
  const { user } = useContext(AuthContext);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await prescriptionAPI.getPrescriptions();
      setPrescriptions(res.data);
    } catch (err) {
      console.error('Failed to fetch history', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-7xl mx-auto w-full pb-12">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Medical History</h1>
          <p className="text-slate-500 mt-1">Review your past diagnoses and prescriptions.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
        </div>
      ) : prescriptions.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-white rounded-xl border border-dashed border-slate-300">
          <div className="bg-slate-50 p-4 rounded-full mb-4">
             <HistoryIcon size={48} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-medium text-slate-700 mb-2">No Medical History Found</h3>
          <p className="text-slate-500 max-w-sm">
            {user.role === 'patient' 
              ? "You don't have any past prescriptions or medical records yet." 
              : "No records found."}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {prescriptions.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                     <FileText className="text-primary-600" size={24} />
                     <div>
                       <h3 className="font-bold text-slate-800">Prescription Record</h3>
                       <p className="text-xs text-slate-500 mt-0.5">
                         {new Date(p.created_at).toLocaleDateString()}
                       </p>
                     </div>
                  </div>
                  {user.role === 'patient' && (
                     <div className="text-sm font-medium text-slate-600 border border-slate-200 px-3 py-1 rounded bg-white">
                       Dr. {p.Doctor?.name || 'Unknown'}
                     </div>
                  )}
                  {user.role !== 'patient' && (
                     <div className="text-sm font-medium text-slate-600 border border-slate-200 px-3 py-1 rounded bg-white">
                       Patient: {p.Patient?.name || 'Unknown'}
                     </div>
                  )}
               </div>

               <div className="p-6">
                 <div className="mb-6">
                   <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Diagnosis / Notes</h4>
                   <p className="text-slate-800 whitespace-pre-line">{p.diagnosis}</p>
                 </div>

                 {p.Schedules && p.Schedules.length > 0 && (
                   <div>
                     <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Prescribed Medicines</h4>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {p.Schedules.map(med => (
                          <div key={med.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50 flex items-start">
                             <Pill className="text-amber-500 mr-3 mt-1 shrink-0" size={18} />
                             <div>
                                <p className="font-bold text-slate-800 text-sm leading-tight">{med.medicine_name}</p>
                                <p className="text-xs text-slate-500 mt-1">{med.dose}</p>
                                <p className="text-xs font-medium text-primary-700 mt-1">{med.frequency}</p>
                                <div className="text-[10px] text-slate-400 mt-2 flex items-center">
                                  <Calendar size={10} className="mr-1"/> {med.duration_days} days
                                </div>
                             </div>
                          </div>
                        ))}
                     </div>
                   </div>
                 )}
               </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
