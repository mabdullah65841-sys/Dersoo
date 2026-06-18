'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '../../../store/auth';
import { chatService } from '../../../modules/chat/services/chat.service';
import { io, Socket } from 'socket.io-client';
import {
  Search,
  Send,
  Paperclip,
  Image as ImageIcon,
  FileText,
  Download,
  Video,
  User,
  Activity,
  ChevronRight,
  Sparkles,
  Info,
  Calendar,
  X,
  ExternalLink,
  MessageCircle,
  Bell,
  Trash2,
  CheckCircle,
} from 'lucide-react';

interface Participant {
  userId: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  fileUrl?: string | null;
  fileName?: string | null;
  fileSize?: string | null;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

interface Conversation {
  id: string;
  title?: string | null;
  createdAt: string;
  participants: Participant[];
  messages: Message[];
}

interface Notification {
  id: string;
  title: string;
  content: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export default function ChatPage() {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Realtime lists
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<{ [key: string]: string }>({}); // userId -> name
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Interactive UI states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [showRightSidebar, setShowRightSidebar] = useState(true);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [toastNotification, setToastNotification] = useState<Notification | null>(null);
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);

  // Video call mockup state
  const [activeVideoCall, setActiveVideoCall] = useState(false);

  // Refs
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch conversations and notifications on mount
  useEffect(() => {
    if (!user) return;

    const initData = async () => {
      try {
        const convList = await chatService.getConversations();
        setConversations(convList);
        
        const notifList = await chatService.getNotifications();
        setNotifications(notifList);
      } catch (err) {
        console.error('Failed to load initial chat data:', err);
      }
    };

    initData();
  }, [user]);

  // Connect to Socket.IO Server
  useEffect(() => {
    const token = localStorage.getItem('dersoo_token');
    if (!token) return;

    // Establish WebSocket Connection
    const socket = io((process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '').replace('/api', '') : 'http://localhost:4000'), {
      auth: { token },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    // Socket Events
    socket.on('connect', () => {
      console.log('Connected to DERSOO real-time server!');
    });

    socket.on('userOnline', (data: { userId: string; name: string }) => {
      setOnlineUserIds((prev) => [...Array.from(new Set([...prev, data.userId]))]);
    });

    socket.on('userOffline', (data: { userId: string }) => {
      setOnlineUserIds((prev) => prev.filter((id) => id !== data.userId));
    });

    // Listen for incoming messages
    socket.on('newMessage', (message: Message) => {
      // If the incoming message belongs to our currently active conversation
      if (selectedConversation && message.conversationId === selectedConversation.id) {
        setMessages((prev) => {
          // Prevent duplicates
          if (prev.some((m) => m.id === message.id)) return prev;
          return [...prev, message];
        });
        
        // Auto scroll to bottom
        setTimeout(scrollToBottom, 100);
      }

      // Update the latest message snippet in the conversations list
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id === message.conversationId) {
            return {
              ...conv,
              messages: [message],
            };
          }
          return conv;
        })
      );
    });

    // Listen for typing events
    socket.on('userTypingStart', (data: { conversationId: string; userId: string; name: string }) => {
      if (selectedConversation && data.conversationId === selectedConversation.id) {
        setTypingUsers((prev) => ({ ...prev, [data.userId]: data.name }));
      }
    });

    socket.on('userTypingEnd', (data: { conversationId: string; userId: string }) => {
      setTypingUsers((prev) => {
        const copy = { ...prev };
        delete copy[data.userId];
        return copy;
      });
    });

    // Listen for in-app system or booking notifications
    socket.on('newNotification', (notification: Notification) => {
      setNotifications((prev) => [notification, ...prev]);
      
      // Trigger growth green live toast overlay
      setToastNotification(notification);
      setTimeout(() => {
        setToastNotification(null);
      }, 5000);
    });

    return () => {
      socket.disconnect();
    };
  }, [selectedConversation]);

  // Load message history when selecting a conversation
  const handleSelectConversation = async (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setTypingUsers({});
    
    try {
      const history = await chatService.getMessages(conversation.id);
      setMessages(history);

      // Join the conversation room via websocket
      if (socketRef.current) {
        socketRef.current.emit('joinConversation', { conversationId: conversation.id });
      }

      setTimeout(scrollToBottom, 50);
    } catch (err) {
      console.error('Failed to load message history:', err);
    }
  };

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Handle typing event emissions
  const handleTextInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessageText(e.target.value);
    if (!selectedConversation || !socketRef.current) return;

    // Emit typingStart
    socketRef.current.emit('typingStart', { conversationId: selectedConversation.id });

    // Throttle typingEnd emission
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('typingEnd', { conversationId: selectedConversation.id });
    }, 1500);
  };

  // Send message submission
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedConversation || !socketRef.current) return;

    // Emit message to Socket.IO gateway
    socketRef.current.emit('sendMessage', {
      conversationId: selectedConversation.id,
      content: messageText.trim(),
    });

    // Stop typing indicator immediately
    socketRef.current.emit('typingEnd', { conversationId: selectedConversation.id });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    setMessageText('');
  };

  // Upload file attachment trigger
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedConversation || !socketRef.current) return;

    setIsUploading(true);
    setUploadProgress('Uploading attachment file...');

    try {
      const res = await chatService.uploadFile(file);
      
      // Emit message payload containing details about file
      socketRef.current.emit('sendMessage', {
        conversationId: selectedConversation.id,
        content: `Shared a file: ${file.name}`,
        fileUrl: res.fileUrl,
        fileName: res.fileName,
        fileSize: res.fileSize,
      });

      setIsUploading(false);
      setUploadProgress('');
    } catch (err) {
      console.error('File upload failed:', err);
      setIsUploading(false);
      setUploadProgress('Upload failed.');
      setTimeout(() => setUploadProgress(''), 3000);
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      await chatService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  // Get active participant info
  const getActiveParticipant = (conversation: Conversation) => {
    return conversation.participants.find((p) => p.userId !== user?.id)?.user;
  };

  // Filter conversations based on query
  const filteredConversations = conversations.filter((conv) => {
    const participant = getActiveParticipant(conv);
    return participant?.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Extract shared media files from messages
  const sharedMediaFiles = messages.filter((m) => m.fileUrl);

  return (
    <div className="relative h-[calc(100vh-140px)] flex flex-col lg:flex-row bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden font-sans">
      
      {/* Live Toast Notification overlay */}
      {toastNotification && (
        <div className="absolute top-4 right-4 z-50 animate-bounce flex items-center gap-3 bg-emerald-50 border border-emerald-250 px-4 py-3 rounded-2xl shadow-lg max-w-sm">
          <div className="p-2 bg-secondary text-on-secondary rounded-full shadow-3xs">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-emerald-900">{toastNotification.title}</div>
            <div className="text-[11px] text-emerald-800 mt-0.5">{toastNotification.content}</div>
          </div>
          <button onClick={() => setToastNotification(null)} className="text-emerald-400 hover:text-emerald-700 ml-2 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Left Conversations Sidebar Panel */}
      <div className="w-full lg:w-80 border-r border-slate-100 flex flex-col bg-slate-50/50">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-secondary" />
            Conversations
          </h2>
          <div className="relative">
            <button
              onClick={() => setShowNotificationDrawer(!showNotificationDrawer)}
              className="relative p-2 text-slate-500 hover:text-secondary hover:bg-slate-50 rounded-full transition-all border border-slate-100 cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {notifications.some((n) => !n.isRead) && (
                <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-secondary rounded-full border border-white"></span>
              )}
            </button>

            {/* Notification drop-down panel */}
            {showNotificationDrawer && (
              <div className="absolute left-0 lg:left-auto lg:right-0 mt-2 z-50 w-80 bg-white border border-slate-200 shadow-2xl rounded-2xl p-4 animate-in fade-in slide-in-from-top-2 duration-205">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                  <span className="text-xs font-bold text-slate-800">Notifications Log</span>
                  <button onClick={handleMarkAllRead} className="text-[10px] font-bold text-secondary hover:text-secondary-fixed flex items-center gap-1 cursor-pointer">
                    <CheckCircle className="h-3 w-3" /> Mark all read
                  </button>
                </div>
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {notifications.length === 0 ? (
                    <div className="text-[11px] text-center text-slate-400 py-6">No notifications yet.</div>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className={`p-2.5 rounded-lg border text-left transition-all ${n.isRead ? 'bg-slate-50/50 border-slate-100' : 'bg-emerald-50/30 border-emerald-100'}`}>
                        <div className="text-[11px] font-bold text-slate-800 flex items-center justify-between">
                          <span>{n.title}</span>
                          <span className={`h-1.5 w-1.5 rounded-full ${n.isRead ? 'bg-transparent' : 'bg-secondary'}`}></span>
                        </div>
                        <p className="text-[10px] text-slate-550 mt-1">{n.content}</p>
                        <span className="text-[8px] text-slate-400 mt-1 block">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search bar */}
        <div className="p-3 border-b border-slate-100 bg-white">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search chat users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 transition-all"
            />
          </div>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredConversations.length === 0 ? (
            <div className="text-xs text-center text-slate-400 py-10">No chats found.</div>
          ) : (
            filteredConversations.map((conv) => {
              const activeParticipant = getActiveParticipant(conv);
              const isSelected = selectedConversation?.id === conv.id;
              const isOnline = activeParticipant && onlineUserIds.includes(activeParticipant.id);
              const latestMessage = conv.messages?.[0];

              return (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConversation(conv)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all border text-left cursor-pointer ${
                    isSelected
                      ? 'bg-slate-950 border-slate-900 text-white shadow-xs'
                      : 'bg-white border-transparent hover:bg-slate-100/85 text-slate-700'
                  }`}
                >
                  {/* Gradients styled avatars */}
                  <div className="relative h-10 w-10 flex-shrink-0 bg-gradient-to-tr from-secondary to-secondary-container rounded-full flex items-center justify-center font-bold text-on-secondary shadow-inner">
                    {activeParticipant?.name.substring(0, 2).toUpperCase() || 'DM'}
                    
                    {/* Live Online state indicator */}
                    <span
                      className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white transition-all ${
                        isOnline ? 'bg-secondary scale-100 animate-pulse' : 'bg-slate-300 scale-90'
                      }`}
                    ></span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                        {activeParticipant?.name || 'Loading user...'}
                      </span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold capitalize ${
                        isSelected 
                          ? 'bg-white/20 text-white' 
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {activeParticipant?.role.toLowerCase() || 'User'}
                      </span>
                    </div>

                    <p className={`text-[10px] truncate mt-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      {latestMessage ? latestMessage.content : 'No messages yet.'}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Center Chat Pane */}
      <div className="flex-1 flex flex-col bg-slate-50/30">
        {selectedConversation ? (
          <>
            {/* Active conversation Header */}
            <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-600 border border-slate-200">
                  {getActiveParticipant(selectedConversation)?.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    {getActiveParticipant(selectedConversation)?.name}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400 mt-0.5 flex items-center gap-1.5">
                    <Activity className={`h-2.5 w-2.5 ${onlineUserIds.includes(getActiveParticipant(selectedConversation)?.id || '') ? 'text-secondary animate-pulse' : 'text-slate-300'}`} />
                    {onlineUserIds.includes(getActiveParticipant(selectedConversation)?.id || '') ? (
                      <span className="text-secondary font-bold">Online</span>
                    ) : (
                      <span>Offline</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Toolbar Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveVideoCall(true)}
                  className="p-2 text-secondary hover:bg-secondary-container/10 hover:border-secondary-container/20 rounded-lg transition-all border border-slate-100 cursor-pointer"
                  title="Mock Classroom Call"
                >
                  <Video className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setShowRightSidebar(!showRightSidebar)}
                  className={`p-2 rounded-lg transition-all border cursor-pointer ${showRightSidebar ? 'bg-secondary-container/15 border-secondary-container/20 text-secondary' : 'text-slate-500 border-slate-100 hover:bg-slate-100'}`}
                  title="Info Sidebar"
                >
                  <Info className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Video call mock modal overlay */}
            {activeVideoCall && (
              <div className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col justify-between p-6 animate-in fade-in duration-300 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1 bg-red-650 rounded-full animate-pulse uppercase tracking-wider">LIVE CLASSROOM</span>
                    <span className="text-[10px] text-slate-300 font-bold">Room ID: clsr-room-{selectedConversation.id.substring(0,6)}</span>
                  </div>
                  <button onClick={() => setActiveVideoCall(false)} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-all text-white cursor-pointer">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex-1 flex flex-col lg:flex-row gap-6 my-6 items-center justify-center">
                  <div className="w-full max-w-sm aspect-video bg-slate-900 rounded-3xl border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
                    <div className="h-16 w-16 bg-gradient-to-tr from-secondary to-secondary-container rounded-full flex items-center justify-center font-bold text-on-secondary text-xl shadow-md">
                      {user?.name.substring(0, 2).toUpperCase()}
                    </div>
                    <span className="absolute bottom-3 left-3 text-[10px] bg-slate-950/80 px-2.5 py-1 rounded-xl font-bold">You (Local Camera)</span>
                  </div>

                  <div className="w-full max-w-sm aspect-video bg-slate-900 rounded-3xl border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
                    <div className="h-16 w-16 bg-slate-850 rounded-full flex items-center justify-center font-bold text-slate-300 text-xl border border-slate-700 shadow-inner">
                      {getActiveParticipant(selectedConversation)?.name.substring(0, 2).toUpperCase()}
                    </div>
                    <span className="absolute bottom-3 left-3 text-[10px] bg-slate-950/80 px-2.5 py-1 rounded-xl font-bold">
                      {getActiveParticipant(selectedConversation)?.name} (Participant)
                    </span>
                  </div>
                </div>

                <div className="flex justify-center gap-4">
                  <button onClick={() => setActiveVideoCall(false)} className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-red-900/20">
                    End Interactive Session
                  </button>
                </div>
              </div>
            )}

            {/* Scrollable messages history list */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <MessageCircle className="h-8 w-8 text-slate-300 mb-2" />
                  <span className="text-xs">No message history. Write a message below to start!</span>
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isSentByMe = msg.senderId === user?.id;
                  
                  return (
                    <div key={msg.id} className={`flex flex-col ${isSentByMe ? 'items-end' : 'items-start'}`}>
                      {/* Avatar name for other user if adjacent message changes */}
                      {!isSentByMe && (
                        <span className="text-[9px] font-bold text-slate-400 mb-1 ml-2">
                          {msg.sender.name}
                        </span>
                      )}

                      <div className={`max-w-[70%] p-3.5 rounded-2xl relative shadow-xs transition-all ${
                        isSentByMe
                          ? 'bg-slate-900 text-white rounded-tr-none'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                      }`}>
                        {/* Text Content */}
                        <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                        {/* Attachment files rendering */}
                        {msg.fileUrl && (
                          <div className={`mt-3 pt-3 border-t ${isSentByMe ? 'border-white/10' : 'border-slate-100'}`}>
                            {msg.fileUrl.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                              // Photo attachments
                              <div className="relative group overflow-hidden rounded-lg cursor-pointer max-h-40 border border-slate-200/20" onClick={() => setLightboxImage(msg.fileUrl || null)}>
                                <img src={msg.fileUrl} alt="Attached" className="object-cover max-h-40 w-full hover:scale-105 transition-all" />
                                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                                  <ExternalLink className="h-5 w-5 text-white" />
                                </div>
                              </div>
                            ) : (
                              // Document/file attachments
                              <a
                                href={msg.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className={`flex items-center justify-between gap-3 p-2.5 rounded-lg border text-left hover:no-underline transition-all ${
                                  isSentByMe ? 'bg-white/10 border-white/20 text-white hover:bg-white/20' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <FileText className="h-5 w-5 text-secondary flex-shrink-0" />
                                  <div className="min-w-0">
                                    <div className="text-[10px] font-bold truncate leading-tight">{msg.fileName}</div>
                                    <div className="text-[8px] text-slate-400 mt-0.5">{msg.fileSize}</div>
                                  </div>
                                </div>
                                <Download className="h-4 w-4 text-slate-400 hover:text-slate-600 flex-shrink-0" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Message Timestamp */}
                      <span className="text-[8px] font-semibold text-slate-400 mt-1 mx-2">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })
              )}

              {/* Multi-participant typing indicator overlay */}
              {Object.keys(typingUsers).length > 0 && (
                <div className="flex items-center gap-2 mt-2 ml-2 animate-pulse">
                  <div className="flex gap-1">
                    <span className="h-1.5 w-1.5 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="h-1.5 w-1.5 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="h-1.5 w-1.5 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                  <span className="text-[9px] text-slate-405 font-bold">
                    {Object.values(typingUsers).join(', ')} typing...
                  </span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Bottom sending input form bar */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 bg-white">
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="*/*"
                />
                
                {/* File Upload Attachment Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 text-slate-400 hover:text-secondary hover:bg-secondary-container/10 hover:border-secondary-container/20 rounded-xl transition-all border border-slate-100 cursor-pointer"
                  disabled={isUploading}
                  title="Upload attachment file"
                >
                  <Paperclip className="h-4 w-4" />
                </button>

                <textarea
                  placeholder={isUploading ? uploadProgress : "Type your message here..."}
                  value={messageText}
                  onChange={handleTextInputChange}
                  disabled={isUploading}
                  rows={1}
                  className="flex-1 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-750 placeholder-slate-400 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary-container/20 transition-all resize-none max-h-24 overflow-y-auto leading-relaxed"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                />

                <button
                  type="submit"
                  disabled={isUploading || !messageText.trim()}
                  className="p-2.5 bg-secondary text-on-secondary hover:bg-secondary-fixed disabled:bg-slate-100 disabled:text-slate-450 rounded-xl transition-all shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <div className="p-4 bg-slate-100/50 rounded-full mb-3 text-slate-450 border border-slate-200/40">
              <MessageCircle className="h-8 w-8 text-secondary" />
            </div>
            <h3 className="text-sm font-bold text-slate-700">Dersoo Realtime Messaging</h3>
            <p className="text-xs max-w-xs text-center text-slate-405 mt-1.5 leading-relaxed">
              Select an active conversation from the sidebar list, or head to the Tutor Marketplace to start learning and discover active mentors!
            </p>
          </div>
        )}
      </div>

      {/* Right Sidebar Detail Info Panel */}
      {selectedConversation && showRightSidebar && (
        <div className="w-full lg:w-64 border-l border-slate-100 flex flex-col bg-white animate-in slide-in-from-right duration-300">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">Participant Details</span>
            <button onClick={() => setShowRightSidebar(false)} className="text-slate-400 hover:text-slate-600">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 flex flex-col items-center border-b border-slate-100">
            <div className="h-16 w-16 bg-gradient-to-tr from-secondary to-secondary-container rounded-full flex items-center justify-center font-bold text-on-secondary text-xl shadow-md mb-3">
              {getActiveParticipant(selectedConversation)?.name.substring(0, 2).toUpperCase()}
            </div>
            <span className="text-xs font-bold text-slate-800">
              {getActiveParticipant(selectedConversation)?.name}
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5">
              {getActiveParticipant(selectedConversation)?.email}
            </span>
            
            <div className="mt-4 flex gap-2">
              <span className="px-2.5 py-1 bg-slate-100 text-slate-750 text-[9px] font-bold rounded-full uppercase border border-slate-200/50">
                {getActiveParticipant(selectedConversation)?.role}
              </span>
              <span className={`px-2.5 py-1 text-[9px] font-bold rounded-full border uppercase ${
                onlineUserIds.includes(getActiveParticipant(selectedConversation)?.id || '') 
                  ? 'bg-emerald-50 text-secondary border-emerald-250/20' 
                  : 'bg-slate-50 text-slate-500 border-slate-200/50'
              }`}>
                {onlineUserIds.includes(getActiveParticipant(selectedConversation)?.id || '') ? 'Active' : 'Offline'}
              </span>
            </div>
          </div>

          {/* Shared files section */}
          <div className="flex-1 overflow-y-auto p-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Shared Documents</span>
            {sharedMediaFiles.length === 0 ? (
              <div className="text-[10px] text-center text-slate-400 py-6">No shared documents in this chat.</div>
            ) : (
              <div className="space-y-2">
                {sharedMediaFiles.map((m) => (
                  <a
                    key={m.id}
                    href={m.fileUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-slate-200 transition-all text-left text-slate-600 text-[10px] font-semibold truncate hover:no-underline"
                  >
                    <FileText className="h-4 w-4 text-secondary flex-shrink-0" />
                    <div className="truncate flex-1 min-w-0">
                      <div className="truncate leading-tight font-bold text-slate-700">{m.fileName}</div>
                      <span className="text-[8px] text-slate-405">{m.fileSize}</span>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lightbox full-size image modal */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-6 cursor-pointer" onClick={() => setLightboxImage(null)}>
          <div className="relative max-w-4xl max-h-[85vh]">
            <button className="absolute -top-10 right-0 p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-all cursor-pointer">
              <X className="h-5 w-5" />
            </button>
            <img src={lightboxImage} alt="Fullscreen attached preview" className="object-contain max-h-[80vh] rounded-2xl border border-white/10 shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}
