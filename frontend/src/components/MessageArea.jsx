import { getSocket } from "../socket";
import React, { useEffect, useRef, useState } from 'react';
import { IoIosArrowRoundBack } from "react-icons/io";
import { IoClose, IoCheckmarkDone } from "react-icons/io5";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FiPhone, FiVideo, FiPaperclip } from "react-icons/fi";
import { RiEmojiStickerLine, RiSendPlane2Fill } from "react-icons/ri";
import { FaImages } from "react-icons/fa6";
import { HiOutlinePhotograph } from "react-icons/hi";
import dp from "../assets/dp.webp";
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedUser } from '../redux/userSlice';
import EmojiPicker from 'emoji-picker-react';
import SenderMessage from './SenderMessage';
import ReceiverMessage from './ReceiverMessage';
import axios from 'axios';
import { serverUrl } from '../main';
import { setMessages, addMessage } from "../redux/messageSlice";

function MessageArea() {
  const { selectedUser, userData, onlineUsers } = useSelector(state => state.user);
  const { messages } = useSelector(state => state.message);
  const dispatch = useDispatch();
  
  const [showPicker, setShowPicker] = useState(false);
  const [input, setInput] = useState("");
  const [frontendImage, setFrontendImage] = useState(null);
  const [backendImage, setBackendImage] = useState(null);
  const [isSending, setIsSending] = useState(false);
  
  const imageRef = useRef();
  const messagesEndRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const inputRef = useRef(null);

  // Check if selected user is online
  const isOnline = onlineUsers?.includes(selectedUser?._id);

  // Scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Close emoji picker on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) {
        setShowPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle socket messages
  useEffect(() => {
    const socket = getSocket();

    if (!socket || !selectedUser) return;

    const handleNewMessage = (mess) => {
        const senderId = String(mess.sender);
        const receiverId = String(mess.receiver);
        const selectedUserId = String(selectedUser._id);

        if (senderId === selectedUserId || receiverId === selectedUserId) {
            dispatch(addMessage(mess));
        }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
        socket.off("newMessage", handleNewMessage);
    };
  }, [selectedUser, dispatch]);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }
      setBackendImage(file);
      setFrontendImage(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setFrontendImage(null);
    setBackendImage(null);
    if (imageRef.current) {
      imageRef.current.value = "";
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if ((input.trim().length === 0 && !backendImage) || isSending) {
      return;
    }
    
    setIsSending(true);
    try {
      const formData = new FormData();
      formData.append("message", input.trim());
      if (backendImage) {
        formData.append("image", backendImage);
      }
      
      const result = await axios.post(
        `${serverUrl}/api/message/send/${selectedUser._id}`,
        formData,
        { withCredentials: true }
      );
      
      dispatch(addMessage(result.data));
      setInput("");
      setFrontendImage(null);
      setBackendImage(null);
      inputRef.current?.focus();
    } catch (error) {
      console.log(error);
    } finally {
      setIsSending(false);
    }
  };

  const onEmojiClick = (emojiData) => {
    setInput(prevInput => prevInput + emojiData.emoji);
    inputRef.current?.focus();
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Create a human-friendly date label for message separators.
  const formatDateLabel = (dateValue) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return '';

    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const isSameDay = (first, second) =>
      first.getFullYear() === second.getFullYear() &&
      first.getMonth() === second.getMonth() &&
      first.getDate() === second.getDate();

    if (isSameDay(date, today)) return 'Today';
    if (isSameDay(date, yesterday)) return 'Yesterday';

    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getDateKey = (dateValue) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  };

  return (
    <div className={`lg:w-[70%] relative ${selectedUser ? "flex" : "hidden"} lg:flex w-full h-full bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex-col overflow-hidden`}>
      
      {selectedUser ? (
        <>
          {/* ===== HEADER ===== */}
          <div className="flex-shrink-0 w-full bg-white/80 backdrop-blur-lg border-b border-gray-200/60 shadow-sm z-10">
            <div className="flex items-center justify-between px-4 lg:px-6 py-3">
              {/* Left section */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => dispatch(setSelectedUser(null))}
                  className="lg:hidden p-2 -ml-2 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors"
                >
                  <IoIosArrowRoundBack className="w-7 h-7 text-gray-600" />
                </button>
                
                <div 
                  className="relative cursor-pointer group"
                  onClick={() => {/* Open profile modal */}}
                >
                  <div className="w-11 h-11 lg:w-12 lg:h-12 rounded-full overflow-hidden ring-2 ring-offset-2 ring-gray-100 group-hover:ring-cyan-200 shadow-lg transition-all duration-300">
                    <img
                      src={selectedUser?.image || dp}
                      alt={selectedUser?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Online Status Indicator */}
                  <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-[2.5px] border-white shadow-sm transition-colors duration-300 ${
                    isOnline ? 'bg-emerald-400' : 'bg-gray-400'
                  }`} />
                </div>

                <div className="flex flex-col min-w-0">
                  <h1 className="text-gray-800 font-semibold text-[16px] lg:text-[17px] truncate">
                    {selectedUser?.name || "User"}
                  </h1>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                      isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-gray-300'
                    }`} />
                    <span className={`text-xs font-medium transition-colors duration-300 ${
                      isOnline ? 'text-emerald-500' : 'text-gray-400'
                    }`}>
                      {isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right section - Action buttons */}
              {/* <div className="flex items-center gap-0.5">
                <button className="p-2.5 rounded-full hover:bg-cyan-50 active:bg-cyan-100 transition-colors group">
                  <FiPhone className="w-[20px] h-[20px] text-gray-500 group-hover:text-cyan-600 transition-colors" />
                </button>
                <button className="p-2.5 rounded-full hover:bg-cyan-50 active:bg-cyan-100 transition-colors group">
                  <FiVideo className="w-[21px] h-[21px] text-gray-500 group-hover:text-cyan-600 transition-colors" />
                </button>
                <button className="p-2.5 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors">
                  <BsThreeDotsVertical className="w-[18px] h-[18px] text-gray-500" />
                </button>
              </div> */}
            </div>
          </div>

          {/* ===== MESSAGES AREA ===== */}
          <div className="flex-1 w-full overflow-y-auto px-4 lg:px-6 py-4 scroll-smooth"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, rgb(226 232 240 / 40%) 1px, transparent 0)`,
              backgroundSize: '24px 24px'
            }}
          >
            {/* Empty State */}
            {(!messages || messages.length === 0) && (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 py-8">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-50 to-teal-50 flex items-center justify-center mb-5 shadow-lg">
                  <svg className="w-10 h-10 text-cyan-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p className="text-base font-semibold text-gray-600 mb-1">No messages yet</p>
                <p className="text-sm text-gray-400 text-center max-w-[260px]">
                  Say hello to {selectedUser?.name?.split(' ')[0] || 'your friend'} and start the conversation!
                </p>
              </div>
            )}

            {/* Messages List */}
            <div className="space-y-3">
              {messages && messages.map((mess, index) => {
                const currentDateKey = getDateKey(mess.createdAt);
                const previousDateKey = index > 0 ? getDateKey(messages[index - 1].createdAt) : null;
                const shouldShowDateSeparator = currentDateKey && currentDateKey !== previousDateKey;

                return (
                  <React.Fragment key={mess._id || index}>
                    {shouldShowDateSeparator && (
                      <div className="flex justify-center mb-4">
                        <span className="px-4 py-1.5 text-[11px] font-medium text-gray-500 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-gray-100">
                          {formatDateLabel(mess.createdAt)}
                        </span>
                      </div>
                    )}

                    {mess.sender === userData._id ? (
                      <SenderMessage 
                        image={mess.image} 
                        message={mess.message}
                        timestamp={mess.createdAt}
                      />
                    ) : (
                      <ReceiverMessage 
                        image={mess.image} 
                        message={mess.message}
                        timestamp={mess.createdAt}
                        senderImage={selectedUser?.image}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div ref={messagesEndRef} className="h-4" />
          </div>

          {/* ===== IMAGE PREVIEW ===== */}
          {frontendImage && (
            <div className="absolute bottom-[88px] left-4 right-4 lg:left-6 lg:right-6 z-20 animate-in slide-in-from-bottom-4 duration-300">
              <div className="inline-flex bg-white p-2 rounded-2xl shadow-2xl border border-gray-200 max-w-fit">
                <div className="relative">
                  <img
                    src={frontendImage}
                    alt="Preview"
                    className="max-w-[180px] max-h-[180px] rounded-xl object-cover"
                  />
                  <button
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 p-1.5 bg-red-500 rounded-full shadow-lg hover:bg-red-600 active:scale-95 transition-all"
                  >
                    <IoClose className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ===== EMOJI PICKER ===== */}
          {showPicker && (
            <div 
              ref={emojiPickerRef} 
              className="absolute bottom-[88px] left-4 lg:left-6 z-30 animate-in slide-in-from-bottom-4 fade-in duration-200"
            >
              <div className="shadow-2xl rounded-2xl overflow-hidden border border-gray-200">
                <EmojiPicker
                  width={320}
                  height={420}
                  onEmojiClick={onEmojiClick}
                  theme="light"
                  searchPlaceHolder="Search emoji..."
                  previewConfig={{ showPreview: false }}
                  skinTonesDisabled
                  lazyLoadEmojis
                />
              </div>
            </div>
          )}

          {/* ===== INPUT AREA ===== */}
          <div className="flex-shrink-0 w-full bg-white/80 backdrop-blur-lg border-t border-gray-200/60 px-4 lg:px-6 py-3">
            <form onSubmit={handleSendMessage} className="flex items-end gap-2 lg:gap-3">
              {/* Left Actions */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowPicker(prev => !prev)}
                  className={`p-2.5 rounded-full transition-all duration-200 ${
                    showPicker 
                      ? 'bg-cyan-100 text-cyan-600' 
                      : 'hover:bg-gray-100 active:bg-gray-200 text-gray-500'
                  }`}
                >
                  <RiEmojiStickerLine className="w-6 h-6" />
                </button>

                <input
                  type="file"
                  accept="image/*"
                  ref={imageRef}
                  hidden
                  onChange={handleImage}
                />
                <button
                  type="button"
                  onClick={() => imageRef.current?.click()}
                  className="p-2.5 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors text-gray-500"
                >
                  <HiOutlinePhotograph className="w-6 h-6" />
                </button>
              </div>

              {/* Input Field */}
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Type a message..."
                  className="w-full h-12 px-5 bg-gray-100/80 rounded-2xl text-[15px] text-gray-700 placeholder:text-gray-400 outline-none border-2 border-transparent focus:border-cyan-400 focus:bg-white transition-all duration-200"
                  onChange={(e) => setInput(e.target.value)}
                  value={input}
                  disabled={isSending}
                />
              </div>

              {/* Send Button */}
              <button
                type="submit"
                disabled={(input.trim().length === 0 && !backendImage) || isSending}
                className={`p-3 rounded-2xl transition-all duration-300 flex-shrink-0 ${
                  (input.trim().length > 0 || backendImage) && !isSending
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-[0.98]'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isSending ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <RiSendPlane2Fill className="w-5 h-5" />
                )}
              </button>
            </form>
          </div>
        </>
      ) : (
        /* ===== WELCOME SCREEN ===== */
        <div className="w-full h-full flex flex-col justify-center items-center bg-gradient-to-br from-slate-50 via-white to-cyan-50/30 px-6">
          <div className="text-center max-w-lg">
            {/* Animated Logo */}
            <div className="relative w-28 h-28 mx-auto mb-8">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400 to-teal-500 animate-pulse opacity-20 blur-xl" />
              <div className="relative w-full h-full rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center shadow-2xl shadow-cyan-500/30">
                <svg
                  className="w-14 h-14 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-700 via-gray-800 to-gray-900 bg-clip-text text-transparent mb-4">
              Welcome to Chatly
            </h1>
            <p className="text-lg text-gray-500 font-medium mb-10">
              Connect, Chat, and Share Moments Instantly
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap justify-center gap-3 mb-10">
              <div className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-full shadow-md border border-gray-100 hover:shadow-lg hover:border-cyan-100 transition-all">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm font-medium text-gray-600">Real-time Chat</span>
              </div>
              <div className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-full shadow-md border border-gray-100 hover:shadow-lg hover:border-cyan-100 transition-all">
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                <span className="text-sm font-medium text-gray-600">Share Images</span>
              </div>
              <div className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-full shadow-md border border-gray-100 hover:shadow-lg hover:border-cyan-100 transition-all">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="text-sm font-medium text-gray-600">Express with Emojis</span>
              </div>
            </div>

            {/* Call to action */}
            <div className="flex items-center justify-center gap-2 text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 15.75L3 12m0 0l3.75-3.75M3 12h18" />
              </svg>
              <p className="text-sm font-medium">
                Select a conversation from the sidebar to start chatting
              </p>
            </div>
          </div>

          {/* Decorative elements */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
        </div>
      )}
    </div>
  );
}

export default MessageArea;