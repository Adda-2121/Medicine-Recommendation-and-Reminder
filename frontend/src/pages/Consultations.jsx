import React, { useState, useEffect, useContext, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import api from '../services/api';
import io from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
const socket = io(SOCKET_URL);

import { 
  Send, 
  Paperclip, 
  PlusCircle, 
  Clock, 
  Activity, 
  User, 
  Search, 
  Info,
  FileText
} from 'lucide-react';
import PrescriptionFormModal from '../components/doctor/PrescriptionFormModal';


const Consultations = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [consultations, setConsultations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showNewForm, setShowNewForm] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // New consultation form state
  const [newConsultation, setNewConsultation] = useState({
    reason: '',
    symptoms_description: ''
  });

  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);

  useEffect(() => {
    // Check if URL has ?action=new
    const queryParams = new URLSearchParams(location.search);
    if (queryParams.get('action') === 'new') {
      setShowNewForm(true);
      // Clean up URL
      navigate('/consultations', { replace: true });
    }
  }, [location, navigate]);

  useEffect(() => {
    fetchConsultations();
  }, []);

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/consultations');
      setConsultations(res.data);
      if (res.data.length > 0 && !activeChatId && !showNewForm) {
        // Auto-select first active or pending consultation
        const activeOrFirst = res.data.find(c => c.status !== 'completed') || res.data[0];
        setActiveChatId(activeOrFirst.id);
      }
    } catch (err) {
      console.error('Failed to fetch consultations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeChatId) {
      // 1. Fetch existing messages
      api.get(`/chat/${activeChatId}`).then(res => {
        const formattedMsgs = res.data.map(m => ({
          id: m.id,
          sender: m.sender_id === user.id ? user.role : (user.role === 'patient' ? 'doctor' : 'patient'),
          text: m.message,
          attachment_url: m.attachment_url,
          time: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
        setMessages(formattedMsgs);
        scrollToBottom();
      }).catch(err => {
        console.error('Error fetching chat history:', err);
      });

      // 2. Join socket room
      socket.emit('join_consultation', activeChatId);

      // 3. Listen for new messages
      const handleReceiveMessage = (msgData) => {
        if (msgData.consultation_id === activeChatId) {
          const newMsg = {
            id: msgData.id,
            sender: msgData.sender_id === user.id ? user.role : (user.role === 'patient' ? 'doctor' : 'patient'),
            text: msgData.message,
            attachment_url: msgData.attachment_url,
            time: new Date(msgData.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages(prev => [...prev, newMsg]);
          setTimeout(scrollToBottom, 100);
        }
      };

      socket.on('receive_message', handleReceiveMessage);

      return () => {
        socket.off('receive_message', handleReceiveMessage);
      };
    }
  }, [activeChatId, user.id, user.role]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChatId) return;

    socket.emit('send_message', {
      consultation_id: activeChatId,
      sender_id: user.id,
      message: newMessage
    });
    
    setNewMessage('');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeChatId) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/chat/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      socket.emit('send_message', {
        consultation_id: activeChatId,
        sender_id: user.id,
        message: 'Shared an attachment',
        attachment_url: res.data.fileUrl
      });
      
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      console.error(err);
      alert('File upload failed.');
    }
  };

  const handleSubmitConsultation = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/consultations', newConsultation);
      setShowNewForm(false);
      setNewConsultation({ reason: '', symptoms_description: '' });
      fetchConsultations(); // fetches list to sync sidebar
      
      // Auto-select and open the newly created consultation!
      if (res.data && res.data.consultation) {
        setActiveChatId(res.data.consultation.id);
      }
      
      alert('Consultation requested successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to request consultation.');
    }
  };

  const activeConsultation = consultations.find(c => c.id === activeChatId);

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      
      {/* Sidebar - Chat List */}
      <div className="w-1/3 border-r border-slate-200 flex flex-col bg-slate-50">
        <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center">
          <h2 className="font-bold text-slate-800 text-lg">Consultations</h2>
          {user.role === 'patient' && (
            <button 
              onClick={() => { setShowNewForm(true); setActiveChatId(null); }}
              className="text-primary-600 hover:bg-primary-50 p-2 rounded-full transition"
            >
              <PlusCircle size={24} />
            </button>
          )}
        </div>
        
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search conversations..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            />
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto hidden-scrollbar">
          {loading ? (
            <div className="p-4 space-y-4 animate-pulse">
               {[1,2,3].map(i => <div key={i} className="h-16 bg-slate-200 rounded-lg"></div>)}
            </div>
          ) : consultations.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <p>No active consultations.</p>
            </div>
          ) : (
            consultations.map(c => (
              <div 
                key={c.id} 
                onClick={() => { setActiveChatId(c.id); setShowNewForm(false); }}
                className={`p-4 border-b border-slate-100 cursor-pointer transition-colors relative
                  ${activeChatId === c.id && !showNewForm ? 'bg-primary-50 border-l-4 border-l-primary-600' : 'hover:bg-slate-100 border-l-4 border-l-transparent'}
                `}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-semibold text-slate-800 line-clamp-1">
                    {user.role === 'patient' 
                      ? (c.Doctor ? `Dr. ${c.Doctor.name}` : 'Awaiting Assignment') 
                      : (c.Patient?.name || 'Unknown Patient')}
                  </h4>
                  <span className="text-xs text-slate-400 whitespace-nowrap ml-2">
                    {new Date(c.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <p className="text-sm text-slate-500 line-clamp-1 mb-2">{c.reason}</p>
                <div className="flex justify-between items-center">
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full inline-block
                    ${c.status === 'completed' ? 'bg-green-100 text-green-700' : 
                      c.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 
                      'bg-amber-100 text-amber-700'}
                  `}>
                    {c.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Content Area (Chat or Info/Form) */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
        
        {/* NEW CONSULTATION FORM */}
        {showNewForm ? (
          <div className="flex-1 overflow-y-auto p-8 max-w-2xl mx-auto w-full">
             <div className="mb-8 text-center">
               <div className="mx-auto bg-primary-100 text-primary-600 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                 <Activity size={32} />
               </div>
               <h2 className="text-2xl font-bold text-slate-800">Request a Consultation</h2>
               <p className="text-slate-500 mt-2">Describe your symptoms to get connected with an available doctor.</p>
             </div>
             
             <form onSubmit={handleSubmitConsultation} className="space-y-6 bg-slate-50 p-6 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Primary Reason for Visit</label>
                  <input 
                    type="text" required
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                    placeholder="e.g., Fever and continuous coughing"
                    value={newConsultation.reason}
                    onChange={e => setNewConsultation({...newConsultation, reason: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Detailed Symptoms Description</label>
                  <textarea 
                    required rows="4"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white resize-none"
                    placeholder="Please provide details about when the symptoms started, how severe they are, etc."
                    value={newConsultation.symptoms_description}
                    onChange={e => setNewConsultation({...newConsultation, symptoms_description: e.target.value})}
                  ></textarea>
                </div>
                <div className="flex justify-end pt-4">
                  <button 
                    type="button" 
                    onClick={() => setShowNewForm(false)}
                    className="px-6 py-2.5 text-slate-600 hover:bg-slate-200 rounded-lg mr-4 font-medium transition"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium shadow-sm transition"
                  >
                    Submit Request
                  </button>
                </div>
             </form>
          </div>
        ) : !activeConsultation ? (
          /* NO CHAT SELECTED STATE */
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
             <div className="bg-slate-50 p-6 rounded-full border border-slate-200 border-dashed mb-4">
               <Info size={48} className="text-slate-300" />
             </div>
             <h3 className="text-lg font-medium text-slate-600 mb-2">No Conversation Selected</h3>
             <p className="text-sm">Choose an active consultation from the sidebar or start a new one.</p>
          </div>
        ) : (
          /* CHAT INTERFACE */
          <>
            {/* Chat Header */}
            <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 bg-white shrink-0 shadow-sm z-10">
              <div className="flex items-center">
                <div className="h-10 w-10 bg-gradient-to-tr from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold shadow-inner">
                  {user.role === 'patient' 
                     ? (activeConsultation.Doctor?.name?.charAt(0) || 'D') 
                     : (activeConsultation.Patient?.name?.charAt(0) || 'P')}
                </div>
                <div className="ml-3">
                  <h3 className="font-bold text-slate-800 leading-tight">
                    {user.role === 'patient' 
                      ? (activeConsultation.Doctor ? `Dr. ${activeConsultation.Doctor.name}` : 'Awaiting Doctor') 
                      : (activeConsultation.Patient?.name || 'Patient')}
                  </h3>
                  <div className="flex items-center text-xs text-slate-500">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full mr-1.5 flex-shrink-0"></span>
                    Online
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                {user.role === 'doctor' && activeConsultation.status !== 'completed' && (
                  <button 
                    onClick={() => setIsPrescriptionModalOpen(true)}
                    className="flex items-center gap-1 text-sm bg-primary-50 text-primary-700 hover:bg-primary-100 px-3 py-1.5 rounded-lg border border-primary-100 font-medium transition mx-2"
                  >
                    <FileText size={16} />
                    Write Prescription
                  </button>
                )}
                <button className="text-slate-400 hover:text-primary-600 p-2 rounded-full hover:bg-slate-100 transition" title="Start Audio Call">
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-phone"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                </button>
                <button className="text-slate-400 hover:text-primary-600 p-2 rounded-full hover:bg-slate-100 transition" title="Start Video Call">
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-video"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>
                </button>
                <button className="text-slate-400 hover:text-primary-600 p-2 rounded-full hover:bg-slate-100 transition" title="Consultation Details">
                  <Info size={20} />
                </button>
              </div>
            </div>

            {/* Chat Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50 flex flex-col space-y-4">
              {/* Initial Case Info Bubble */}
              <div className="mx-auto bg-white border border-slate-200 rounded-lg p-4 max-w-md shadow-sm text-sm text-center mb-4">
                <h4 className="font-semibold text-slate-700 mb-1 border-b border-slate-100 pb-2">Consultation Details</h4>
                <p className="text-slate-600 mt-2 font-medium">Reason: {activeConsultation.reason}</p>
                <p className="text-slate-500 mt-1 italic">"{activeConsultation.symptoms_description}"</p>
                <div className="text-xs text-slate-400 mt-3 pt-2 border-t border-slate-50 flex justify-center items-center">
                  <Clock size={12} className="mr-1" /> Requested on {new Date(activeConsultation.created_at).toLocaleString()}
                </div>
              </div>

              {messages.map((msg, index) => {
                const isSentByMe = (msg.sender === user.role);
                const isSystem = msg.sender === 'system';

                if (isSystem) {
                  return (
                    <div key={index} className="flex justify-center my-2">
                       <span className="bg-slate-200 text-slate-600 text-xs px-3 py-1 rounded-full">{msg.text}</span>
                    </div>
                  );
                }

                return (
                  <div key={index} className={`flex ${isSentByMe ? 'justify-end' : 'justify-start'}`}>
                    {!isSentByMe && (
                      <div className="h-8 w-8 bg-slate-300 rounded-full mr-2 flex-shrink-0 self-end"></div>
                    )}
                    <div className={`max-w-[70%] rounded-2xl p-4 shadow-sm relative group
                      ${isSentByMe 
                        ? 'bg-primary-600 text-white rounded-br-sm' 
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'}
                    `}>
                      <p className="text-[15px] leading-relaxed break-words">{msg.text}</p>
                      
                      {msg.attachment_url && (
                        (() => {
                           const fullUrl = msg.attachment_url.startsWith('http') ? msg.attachment_url : `${SOCKET_URL}${msg.attachment_url}`;
                           return fullUrl.match(/\.(jpeg|jpg|gif|png)$/i) != null ? (
                             <img src={fullUrl} alt="attachment" className="mt-2 rounded-lg max-w-full max-h-48 object-contain" />
                           ) : (
                             <a href={fullUrl} target="_blank" rel="noopener noreferrer" className={`inline-block mt-2 px-3 py-1 rounded text-sm underline break-all ${isSentByMe ? 'bg-white/20' : 'bg-slate-100 text-primary-600'}`}>
                               View Attachment
                             </a>
                           );
                        })()
                      )}

                      <span className={`text-[10px] mt-1 block text-right font-medium opacity-70
                        ${isSentByMe ? 'text-primary-100' : 'text-slate-400'}
                      `}>
                        {msg.time}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input Area */}
            <div className="h-20 bg-white border-t border-slate-200 px-6 py-4 flex items-center shrink-0">
              <input 
                 type="file" 
                 ref={fileInputRef} 
                 className="hidden" 
                 onChange={handleFileUpload}
                 disabled={activeConsultation.status === 'completed'}
              />
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={activeConsultation.status === 'completed'}
                className="text-slate-400 hover:text-slate-600 p-2 mr-2 transition disabled:opacity-50 disabled:hover:text-slate-400"
              >
                <Paperclip size={22} />
              </button>
              
              <form onSubmit={handleSendMessage} className="flex-1 flex items-center relative">
                <input 
                  type="text" 
                  autoComplete="off"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={activeConsultation.status === 'completed' ? "This consultation is closed." : "Type your message..."}
                  disabled={activeConsultation.status === 'completed'}
                  className="w-full bg-slate-100 rounded-full pl-5 pr-14 py-3 border-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim() || activeConsultation.status === 'completed'}
                  className="absolute right-2 top-1.5 p-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-full transition disabled:opacity-50 disabled:hover:bg-primary-600 flex items-center justify-center h-9 w-9"
                >
                  <Send size={16} className="ml-0.5" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>

      {activeConsultation && (
        <PrescriptionFormModal 
           isOpen={isPrescriptionModalOpen}
           onClose={() => setIsPrescriptionModalOpen(false)}
           consultationId={activeConsultation.id}
           patientId={activeConsultation.patient_id}
           onSuccess={() => {
              alert('Prescription sent successfully!');
              // Optionally trigger a status update to 'completed' here 
              // or send a chat message about the prescription
              socket.emit('send_message', {
                consultation_id: activeChatId,
                sender_id: user.id,
                message: 'I have issued a prescription for you. You can find it in your History or Reminders tab.'
              });
           }}
        />
      )}

    </div>
  );
};

export default Consultations;
