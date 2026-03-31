import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Calendar, Clock, CreditCard, CheckCircle, AlertCircle } from 'lucide-react';

const AppointmentBooking = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('telebirr');
  const [phone, setPhone] = useState('');

  const [loading, setLoading] = useState(false);
  const [fetchingDoctor, setFetchingDoctor] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchDoctor();
  }, [doctorId]);

  const fetchDoctor = async () => {
    try {
      const res = await api.get(`/users/doctors/${doctorId}`);
      setDoctor(res.data);
    } catch (err) {
      console.error(err);
      setError('Could not load doctor details.');
    } finally {
      setFetchingDoctor(false);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Create appointment which internally processes mock payment
      const payload = {
        doctor_id: doctorId,
        appointment_date: date,
        appointment_time: time,
        notes,
        payment_method: paymentMethod,
        amount: 500, // Hardcoded fee
        phone_number: phone
      };

      await api.post('/appointments', payload);
      setSuccess(true);
      setTimeout(() => {
        navigate('/patient'); // Go back to dashboard after success
      }, 3000);
    } catch (err) {
       console.error(err);
       setError(err.response?.data?.message || 'Payment or Booking failed. Please try again.');
    } finally {
       setLoading(false);
    }
  };

  if (fetchingDoctor) {
    return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto justify-center mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Booking Confirmed!</h2>
        <p className="text-slate-600 mb-6">Your appointment and payment have been successfully processed.</p>
        <div className="animate-pulse text-sm text-primary-600">Redirecting to dashboard...</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Book Appointment</h1>
        <p className="text-slate-600 mt-2">Schedule your session with Dr. {doctor?.name?.split(' ').pop()}</p>
      </div>

      <form onSubmit={handleBooking} className="space-y-6">
        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-lg flex gap-3 text-sm">
             <AlertCircle className="w-5 h-5 flex-shrink-0" />
             <span>{error}</span>
          </div>
        )}

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-500" />
            Date & Time
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Select Date</label>
              <input 
                type="date" 
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={date}
                onChange={e => setDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Select Time</label>
              <input 
                type="time" 
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={time}
                onChange={e => setTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary-500" />
            Payment Details
          </h3>
          <p className="text-sm text-slate-500 mb-4 font-medium">Fee: 500 ETB</p>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-colors ${paymentMethod === 'telebirr' ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'}`}>
              <input type="radio" name="payment" value="telebirr" className="sr-only" checked={paymentMethod === 'telebirr'} onChange={() => setPaymentMethod('telebirr')} />
              <div className="font-bold text-primary-600">telebirr</div>
            </label>
            <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-colors ${paymentMethod === 'cbebirr' ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'}`}>
              <input type="radio" name="payment" value="cbebirr" className="sr-only" checked={paymentMethod === 'cbebirr'} onChange={() => setPaymentMethod('cbebirr')} />
              <div className="font-bold text-[#f7931e]">CBE Birr</div>
            </label>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-2">Phone Number for Payment</label>
             <input 
                type="tel" 
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="09..."
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <label className="block text-sm font-medium text-slate-700 mb-2">Reason for Visit / Notes (Optional)</label>
          <textarea 
            className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
            rows="3"
            placeholder="Briefly describe your symptoms..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
          ></textarea>
        </div>

        <button 
           type="submit"
           disabled={loading}
           className="w-full flex items-center justify-center py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold shadow-md transition-colors disabled:opacity-75"
        >
          {loading ? (
             <div className="flex gap-2 items-center">
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                <span>Processing Payment...</span>
             </div>
          ) : (
            <span>Confirm & Pay 500 ETB</span>
          )}
        </button>

      </form>
    </div>
  );
};

export default AppointmentBooking;
