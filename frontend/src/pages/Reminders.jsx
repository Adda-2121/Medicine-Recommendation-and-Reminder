import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { reminderAPI } from '../services/api';
import { Bell, Clock, Pill, Check, X, Timer } from 'lucide-react';

const Reminders = () => {
  const { user } = useContext(AuthContext);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReminders = async () => {
    try {
      setLoading(true);
      const res = await reminderAPI.getReminders();
      setReminders(res.data);
    } catch (err) {
      console.error('Failed to fetch reminders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleAction = async (id, action) => {
    try {
      await reminderAPI.logAction(id, { action, notes: 'Logged from dashboard' });
      fetchReminders();
    } catch (err) {
      alert(`Failed to mark reminder as ${action}`);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-7xl mx-auto w-full">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Medicine Schedule & Reminders</h1>
          <p className="text-slate-500 mt-1">
            {user.role === 'patient' ? 'Track your daily medicine intake.' : 'Monitor patient adherence schedules.'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
        </div>
      ) : reminders.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-white rounded-xl border border-dashed border-slate-300">
          <div className="bg-slate-50 p-4 rounded-full mb-4">
             <Bell size={48} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-medium text-slate-700 mb-2">No Scheduled Medicines</h3>
          <p className="text-slate-500 max-w-sm">
            {user.role === 'patient' 
              ? "Your doctor hasn't prescribed any scheduled medications yet." 
              : "No active reminders found."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reminders.map(r => {
            const isMedicine = r.reminder_type === 'medicine';
            const pastDue = new Date(r.scheduled_time) < new Date() && r.status === 'pending';
            const isActionable = ['pending', 'sent', 'snoozed'].includes(r.status);
            
            return (
              <div 
                key={r.id} 
                className={`bg-white rounded-xl border p-5 relative group transition-shadow hover:shadow-md
                  ${!isActionable ? 'border-emerald-200 bg-emerald-50/20' : pastDue ? 'border-red-300 bg-red-50/30' : 'border-slate-200 border-l-4 border-l-primary-500'}`}
              >
                
                <div className="flex items-start mb-4">
                  <div className={`p-3 rounded-lg mr-4
                     ${!isActionable ? 'bg-emerald-100 text-emerald-600' : isMedicine ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}
                  >
                     {isMedicine ? <Pill size={24} /> : <Clock size={24} />}
                  </div>
                  <div className="flex-1">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full mb-1 inline-block
                       ${r.status === 'taken' ? 'bg-emerald-100 text-emerald-700' : 
                         r.status === 'skipped' ? 'bg-red-100 text-red-700' : 
                         r.status === 'snoozed' ? 'bg-amber-100 text-amber-700' : 
                         pastDue ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}
                    >
                      {r.status}
                    </span>
                    <h3 className="font-bold text-slate-800 text-lg">{r.Schedule?.medicine_name || r.description || r.reminder_type}</h3>
                    <p className="text-slate-600 text-sm mt-0.5">{r.Schedule?.dose} - {r.Schedule?.frequency}</p>
                    {user.role !== 'patient' && (
                      <p className="text-xs text-slate-500 mt-1 font-medium">Patient: {r.Patient?.name || 'Unknown'}</p>
                    )}
                  </div>
                </div>
                
                <div className="bg-slate-50 p-3 rounded-lg flex items-center justify-between mb-4">
                   <div className="flex items-center text-slate-600 font-medium text-sm">
                     <Clock size={16} className="mr-2 text-slate-400" />
                     {new Date(r.scheduled_time).toLocaleDateString()}
                   </div>
                   <span className="text-primary-700 font-bold">
                     {new Date(r.scheduled_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </span>
                </div>

                {/* Patient Actions */}
                {user.role === 'patient' && isActionable && (
                  <div className="grid grid-cols-3 gap-2">
                    <button onClick={() => handleAction(r.id, 'taken')} className="flex flex-col items-center justify-center p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition">
                      <Check size={18} className="mb-1" />
                      <span className="text-xs font-bold">Taken</span>
                    </button>
                    <button onClick={() => handleAction(r.id, 'snoozed')} className="flex flex-col items-center justify-center p-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 transition">
                      <Timer size={18} className="mb-1" />
                      <span className="text-xs font-bold">Snooze</span>
                    </button>
                    <button onClick={() => handleAction(r.id, 'skipped')} className="flex flex-col items-center justify-center p-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition">
                      <X size={18} className="mb-1" />
                      <span className="text-xs font-bold">Skip</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Reminders;
