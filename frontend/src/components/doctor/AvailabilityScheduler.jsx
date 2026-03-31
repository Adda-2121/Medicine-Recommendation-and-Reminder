import React, { useState } from 'react';
import { Calendar, Plus, Trash2, Save } from 'lucide-react';
import api from '../../services/api';

const AvailabilityScheduler = () => {
   // Simplified mock state for available days/times. In a real app this syncs with DoctorProfile.
   const [schedule, setSchedule] = useState([
     { day: 'Monday', start: '09:00', end: '17:00' },
     { day: 'Wednesday', start: '10:00', end: '15:00' },
   ]);

   const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

   const handleAddSlot = () => {
     setSchedule([...schedule, { day: 'Monday', start: '09:00', end: '17:00' }]);
   };

   const handleRemoveSlot = (index) => {
     const newSched = [...schedule];
     newSched.splice(index, 1);
     setSchedule(newSched);
   };

   const handleUpdateSlot = (index, field, value) => {
     const newSched = [...schedule];
     newSched[index][field] = value;
     setSchedule(newSched);
   };

   const handleSave = async () => {
      // Typically this would save to the backend. We'll simulate success.
      try {
         // await api.put('/users/profile/availability', { schedule });
         alert('Availability saved successfully!');
      } catch (err) {
         console.error('Error saving', err);
      }
   };

   return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
         <div className="flex justify-between items-center mb-6">
            <div>
               <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                 <Calendar className="w-6 h-6 text-primary-600" />
                 Availability Schedule
               </h2>
               <p className="text-sm text-slate-500 mt-1">Manage your weekly consultation hours</p>
            </div>
            <button 
               onClick={handleSave}
               className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors border border-transparent"
            >
               <Save className="w-4 h-4" />
               Save Changes
            </button>
         </div>

         <div className="space-y-4">
            {schedule.map((slot, index) => (
               <div key={index} className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200 w-full">
                  <select 
                     value={slot.day}
                     onChange={(e) => handleUpdateSlot(index, 'day', e.target.value)}
                     className="w-full sm:w-auto px-4 py-2 rounded-lg border border-slate-200 bg-white"
                  >
                     {days.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                     <input 
                        type="time" 
                        value={slot.start}
                        onChange={(e) => handleUpdateSlot(index, 'start', e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-white"
                     />
                     <span className="text-slate-500 font-medium text-sm">to</span>
                     <input 
                        type="time" 
                        value={slot.end}
                        onChange={(e) => handleUpdateSlot(index, 'end', e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-white"
                     />
                  </div>

                  <button 
                     onClick={() => handleRemoveSlot(index)}
                     className="ml-auto flex shrink-0 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent"
                  >
                     <Trash2 className="w-5 h-5" />
                  </button>
               </div>
            ))}
         </div>

         <button 
            onClick={handleAddSlot}
            className="mt-6 flex justify-center items-center gap-2 w-full border-2 border-dashed border-slate-300 text-slate-600 hover:border-primary-500 hover:text-primary-600 rounded-lg py-3 font-medium transition-colors"
         >
            <Plus className="w-5 h-5" />
            Add Time Slot
         </button>
      </div>
   );
};

export default AvailabilityScheduler;
