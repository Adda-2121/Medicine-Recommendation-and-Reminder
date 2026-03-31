import React, { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';

const PrescriptionFormModal = ({ isOpen, onClose, consultationId, patientId, onSuccess }) => {
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [medicines, setMedicines] = useState([
     { medicine_name: '', dose: '', frequency: '1x a day', duration_days: 7, times_per_day: ['08:00'] }
  ]);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleAddMedicine = () => {
    setMedicines([...medicines, { medicine_name: '', dose: '', frequency: '1x a day', duration_days: 7, times_per_day: ['08:00'] }]);
  };

  const handleRemoveMedicine = (index) => {
    const newMeds = [...medicines];
    newMeds.splice(index, 1);
    setMedicines(newMeds);
  };

  const handleChangeMedicine = (index, field, value) => {
    const newMeds = [...medicines];
    newMeds[index][field] = value;
    
    // Auto-adjust times array length based on frequency string parsing approx
    if (field === 'frequency') {
       const countMatch = value.match(/\d+/);
       const count = countMatch ? parseInt(countMatch[0]) : 1;
       
       let times = ['08:00'];
       if (count === 2) times = ['08:00', '20:00'];
       if (count === 3) times = ['08:00', '14:00', '20:00'];
       if (count === 4) times = ['08:00', '12:00', '16:00', '20:00'];
       
       newMeds[index].times_per_day = times;
    }

    setMedicines(newMeds);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/prescriptions', {
        consultation_id: consultationId,
        patient_id: patientId,
        diagnosis,
        notes,
        medicines
      });
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to formulate prescription.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800">Write Prescription</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Diagnosis</label>
                <input 
                  type="text" required
                  placeholder="e.g. Acute Pharyngitis"
                  value={diagnosis} onChange={e => setDiagnosis(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Doctor Notes / Remarks</label>
                <input 
                  type="text"
                  placeholder="Drink warm water, rest well."
                  value={notes} onChange={e => setNotes(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
           </div>

           <div className="border-t border-slate-200 pt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800">Medicines ({medicines.length})</h3>
                <button type="button" onClick={handleAddMedicine} className="text-sm font-medium text-primary-600 hover:bg-primary-50 px-3 py-1.5 rounded-lg flex items-center gap-1">
                  <Plus size={16} /> Add Medicine
                </button>
              </div>

              <div className="space-y-4">
                {medicines.map((med, idx) => (
                   <div key={idx} className="p-4 border border-slate-200 rounded-xl bg-slate-50 relative group">
                      <button type="button" onClick={() => handleRemoveMedicine(idx)} className="absolute top-3 right-3 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 size={18} />
                      </button>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                         <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">Medicine Name</label>
                            <input type="text" required value={med.medicine_name} onChange={e => handleChangeMedicine(idx, 'medicine_name', e.target.value)} placeholder="Amoxicillin 500mg" className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-primary-500 text-sm" />
                         </div>
                         <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">Dose Amount</label>
                            <input type="text" required value={med.dose} onChange={e => handleChangeMedicine(idx, 'dose', e.target.value)} placeholder="1 tablet" className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-primary-500 text-sm" />
                         </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                         <div className="col-span-2">
                           <label className="block text-xs font-semibold text-slate-500 mb-1">Frequency</label>
                           <select value={med.frequency} onChange={e => handleChangeMedicine(idx, 'frequency', e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-primary-500 text-sm">
                              <option>1x a day</option>
                              <option>2x a day</option>
                              <option>3x a day</option>
                              <option>4x a day</option>
                              <option>As needed</option>
                           </select>
                         </div>
                         <div className="col-span-2">
                           <label className="block text-xs font-semibold text-slate-500 mb-1">Duration (Days)</label>
                           <input type="number" min="1" required value={med.duration_days} onChange={e => handleChangeMedicine(idx, 'duration_days', parseInt(e.target.value))} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-primary-500 text-sm" />
                         </div>
                      </div>
                   </div>
                ))}
              </div>
           </div>

           <div className="pt-4 flex justify-end gap-3 border-t border-slate-200">
             <button type="button" onClick={onClose} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-lg">Cancel</button>
             <button type="submit" disabled={loading} className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg disabled:opacity-75 flex flex-center gap-2">
               {loading && <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></div>}
               {loading ? 'Submitting...' : 'Issue Prescription'}
             </button>
           </div>
        </form>
      </div>
    </div>
  );
};

export default PrescriptionFormModal;
