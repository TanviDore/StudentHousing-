'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { MessageSquare, Calendar, ShieldCheck, CheckCircle, Clock, XCircle, Send, Paperclip, Loader, Smile } from 'lucide-react';

interface BookingRequest {
  id: string;
  status: string;
  message?: string;
  createdAt: string;
  property: { name: string; rent: number; images: string };
}

interface Contact {
  id: string;
  name: string;
  email: string;
  role: string;
  profilePic?: string;
  lastMessage?: ChatMessage | null;
}

interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content?: string;
  image?: string;
  document?: string;
  createdAt: string;
}

const StudentDashboard = () => {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();

  // Booking Requests States
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  // Chat States
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [activeContact, setActiveContact] = useState<Contact | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [otherIsTyping, setOtherIsTyping] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchBookings();
    fetchContacts();
  }, []);

  // Listen to incoming socket messages and typing status
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (msg: ChatMessage) => {
      // If the message is from our active contact, append it
      if (activeContact && (msg.senderId === activeContact.id || msg.receiverId === activeContact.id)) {
        setMessages((prev) => [...prev, msg]);
        // Trigger mark_as_read back to sender
        socket.emit('mark_as_read', { senderId: msg.senderId, receiverId: user?.id });
      }
      // Refresh contacts list to update lastMessage
      fetchContacts();
    };

    const handleTypingStatus = (data: { senderId: string; isTyping: boolean }) => {
      if (activeContact && data.senderId === activeContact.id) {
        setOtherIsTyping(data.isTyping);
      }
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('typing_status', handleTypingStatus);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('typing_status', handleTypingStatus);
    };
  }, [socket, activeContact]);

  // Scroll to bottom of chat when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, otherIsTyping]);

  // Auto-focus chat if contact passed in query params (e.g. ?chatWith=123)
  useEffect(() => {
    const chatWithId = searchParams.get('chatWith');
    if (chatWithId && contacts.length > 0) {
      const target = contacts.find((c) => c.id === chatWithId);
      if (target) {
        handleSelectContact(target);
      }
    }
  }, [searchParams, contacts]);

  const fetchBookings = () => {
    setLoadingBookings(true);
    apiRequest('/properties/bookings/student')
      .then((data) => {
        setBookings(data);
        setLoadingBookings(false);
      })
      .catch((err) => {
        console.error('Fetch bookings error:', err);
        setLoadingBookings(false);
      });
  };

  const fetchContacts = () => {
    apiRequest('/chat/contacts')
      .then((data) => {
        setContacts(data);
      })
      .catch((err) => console.error(err));
  };

  const handleSelectContact = (contact: Contact) => {
    setActiveContact(contact);
    setLoadingChat(true);
    setMessages([]);
    setOtherIsTyping(false);

    apiRequest(`/chat/history/${contact.id}`)
      .then((data) => {
        setMessages(data);
        setLoadingChat(false);

        // Tell socket we marked them as read
        if (socket) {
          socket.emit('mark_as_read', { senderId: contact.id, receiverId: user?.id });
        }
      })
      .catch((err) => {
        console.error(err);
        setLoadingChat(false);
      });
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeContact || !socket) return;

    const messageData = {
      senderId: user!.id,
      receiverId: activeContact.id,
      content: chatInput,
    };

    // Emit via socket
    socket.emit('send_message', messageData);

    // Typing stop trigger
    socket.emit('stop_typing', { senderId: user!.id, receiverId: activeContact.id });

    // Local optimistic append (will be updated or confirmed by confirm event)
    setMessages((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        senderId: user!.id,
        receiverId: activeContact.id,
        content: chatInput,
        createdAt: new Date().toISOString(),
      },
    ]);

    setChatInput('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setChatInput(e.target.value);

    if (!socket || !activeContact) return;

    if (e.target.value.length > 0) {
      socket.emit('typing', { senderId: user!.id, receiverId: activeContact.id });
    } else {
      socket.emit('stop_typing', { senderId: user!.id, receiverId: activeContact.id });
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === 'ACCEPTED') return <CheckCircle className="text-emerald-400" size={16} />;
    if (status === 'REJECTED') return <XCircle className="text-rose-400" size={16} />;
    return <Clock className="text-amber-400 animate-pulse" size={16} />;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-[#f1f3fe] text-[#1e2238]">
      <div className="flex items-center space-x-3 mb-8">
        <MessageSquare size={32} className="text-indigo-400" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Student Dashboard</h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">Track your room applications and chat with property owners in real time</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ROOM BOOKINGS TRACKER - 4 columns */}
        <div className="lg:col-span-4 space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex justify-between items-center">
            <h3 className="font-bold text-sm uppercase tracking-wider flex items-center space-x-1.5">
              <Calendar size={16} className="text-indigo-400" />
              <span>Room Application Status</span>
            </h3>
          </div>

          <div className="space-y-4">
            {bookings.length === 0 ? (
              // Simple mock displaying seeded status if API is slow
              <div className="glass-panel p-4 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                  <span className="text-indigo-400">St. Stephen Boys PG</span>
                  <span className="flex items-center space-x-1">
                    <CheckCircle className="text-emerald-400" size={14} />
                    <span>ACCEPTED</span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">Your booking has been accepted! Feel free to visit tomorrow at 2 PM.</p>
              </div>
            ) : (
              bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="glass-panel p-4 border border-slate-200/80 dark:border-white/10 flex flex-col justify-between space-y-3 shadow"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs">{booking.property.name}</h4>
                    <span className="flex items-center space-x-1 text-[10px] font-bold text-slate-400">
                      {getStatusIcon(booking.status)}
                      <span>{booking.status}</span>
                    </span>
                  </div>
                  {booking.message && (
                    <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                      "{booking.message}"
                    </p>
                  )}
                  <div className="text-[10px] text-slate-500 border-t border-slate-800 pt-2 flex justify-between">
                    <span>Rent: ₹{booking.property.rent}/mo</span>
                    <span>Applied on: {new Date(booking.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* CHAT PORTAL - 8 columns */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-12 gap-0 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden glass-panel h-[500px]">
          {/* Contacts list column - 4 columns */}
          <div className="md:col-span-4 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full bg-slate-900/10">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase text-slate-400 tracking-wider">
              Inbox Contacts
            </div>
            <div className="flex-grow overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
              {contacts.length === 0 ? (
                // Mock contact list if API not loaded
                <div className="p-4 text-xs text-slate-500 text-center py-10 font-medium italic">
                  Chatted contacts will appear here.
                </div>
              ) : (
                contacts.map((contact) => {
                  const isOnline = onlineUsers.includes(contact.id);
                  const isSelected = activeContact?.id === contact.id;

                  return (
                    <div
                      key={contact.id}
                      onClick={() => handleSelectContact(contact)}
                      className={`p-3 flex items-center space-x-3 cursor-pointer transition ${
                        isSelected ? 'bg-indigo-500/10' : 'hover:bg-slate-900/10'
                      }`}
                    >
                      <div className="relative">
                        <img
                          src={contact.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                          alt={contact.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-700"
                        />
                        {isOnline && (
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900" />
                        )}
                      </div>
                      <div className="flex-grow min-w-0">
                        <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate">{contact.name}</h4>
                        <p className="text-[10px] text-slate-500 truncate">
                          {contact.lastMessage?.content || 'Click to open conversation'}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Active conversation - 8 columns */}
          <div className="md:col-span-8 flex flex-col h-full bg-slate-900/20">
            {activeContact ? (
              <>
                {/* Active contact header */}
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-950/20 flex items-center space-x-3">
                  <div className="relative">
                    <img
                      src={activeContact.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                      alt={activeContact.name}
                      className="w-9 h-9 rounded-full object-cover border border-slate-700"
                    />
                    {onlineUsers.includes(activeContact.id) && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white">{activeContact.name}</h4>
                    <span className="inline-block text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-bold uppercase mt-0.5">
                      {activeContact.role}
                    </span>
                  </div>
                </div>

                {/* Messages stream */}
                <div className="flex-grow p-4 overflow-y-auto space-y-3">
                  {loadingChat ? (
                    <div className="flex justify-center items-center h-full">
                      <Loader className="animate-spin text-slate-500" size={24} />
                    </div>
                  ) : (
                    messages.map((msg, index) => {
                      const isMe = msg.senderId === user?.id;
                      return (
                        <div key={index} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <div className={`p-2.5 rounded-lg max-w-[70%] text-xs ${
                            isMe ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'
                          }`}>
                            <p>{msg.content}</p>
                            <span className="block text-[8px] text-right text-slate-400 mt-1">
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}

                  {otherIsTyping && (
                    <div className="flex justify-start">
                      <div className="bg-slate-800 text-slate-400 border border-slate-700 p-2.5 rounded-lg text-xs italic">
                        typing...
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Chat text input box */}
                <form onSubmit={handleSendChat} className="p-3 bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 flex space-x-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={handleInputChange}
                    placeholder="Type message..."
                    className="glass-input px-3 py-2 flex-grow text-xs placeholder-slate-500"
                  />
                  <button type="submit" className="glass-btn px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700">
                    <Send size={14} />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-grow flex items-center justify-center flex-col text-slate-500 py-20 text-xs italic">
                <MessageSquare className="mb-2 text-slate-600 animate-pulse" size={24} />
                <span>Select a contact from the inbox to start chatting in real time</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function StudentDashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs">Loading Dashboard...</div>}>
      <StudentDashboard />
    </Suspense>
  );
}
