import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dp from "../assets/dp.webp";
import { IoIosSearch } from "react-icons/io";
import { RxCross2 } from "react-icons/rx";
import { BiLogOutCircle } from "react-icons/bi";
import { IoSettingsOutline } from "react-icons/io5";
import { HiOutlineUsers } from "react-icons/hi2";
import { serverUrl } from '../main';
import axios from 'axios';
import { setOtherUsers, setSearchData, setSelectedUser, setUserData, clearUnread } from '../redux/userSlice';
import { useNavigate } from 'react-router-dom';

function SideBar() {
  const { userData, otherUsers, selectedUser, onlineUsers, searchData, unreadCounts } = useSelector(state => state.user);
  const [search, setSearch] = useState(false);
  const [input, setInput] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const searchRef = useRef();
  const searchInputRef = useRef();

  // Focus search input when search opens
  useEffect(() => {
    if (search && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [search]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearch(false);
        setInput("");
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogOut = async () => {
    setLoggingOut(true);
    try {
      await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true });
      dispatch(setUserData(null));
      dispatch(setOtherUsers(null));
      navigate("/login");
    } catch (error) {
      console.log(error);
    } finally {
      setLoggingOut(false);
    }
  };

  const handleSearch = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/user/search?query=${input}`, { withCredentials: true });
      dispatch(setSearchData(result.data));
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (input.trim()) {
      const debounce = setTimeout(() => handleSearch(), 300);
      return () => clearTimeout(debounce);
    } else {
      dispatch(setSearchData([]));
    }
  }, [input]);

  // Unread messages are handled centrally in App.jsx.

  const onlineOtherUsers = otherUsers?.filter(user => onlineUsers?.includes(user._id)) || [];

  // Open a conversation and clear its unread count
  const handleSelectUser = (user) => {
    dispatch(setSelectedUser(user));
    dispatch(clearUnread(user._id));
  };

  return (
    <div className={`lg:w-[30%] w-full h-full overflow-hidden lg:flex flex-col bg-white relative ${!selectedUser ? "flex" : "hidden"}`}>

      {/* ===== HEADER ===== */}
      <div className="flex-shrink-0 px-5 pt-6 pb-4 bg-gradient-to-br from-cyan-500 via-cyan-500 to-teal-400">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Chatly
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/profile")}
              className="p-2 rounded-full hover:bg-white/15 transition-colors"
            >
              <IoSettingsOutline className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={handleLogOut}
              disabled={loggingOut}
              className="p-2 rounded-full hover:bg-white/15 transition-colors"
            >
              {loggingOut ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <BiLogOutCircle className="w-5 h-5 text-white" />
              )}
            </button>
          </div>
        </div>

        {/* Profile section */}
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-white/30 shadow-lg cursor-pointer hover:ring-white/60 transition-all"
            onClick={() => navigate("/profile")}
          >
            <img src={userData?.image || dp} alt="" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="text-white/70 text-xs font-medium">Welcome back</p>
            <h2 className="text-white font-semibold text-lg leading-tight">
              {userData?.name || "User"}
            </h2>
          </div>
        </div>

        {/* Search bar */}
        <div ref={searchRef} className="relative">
          <div className="relative flex items-center">
            <IoIosSearch className="absolute left-3.5 w-5 h-5 text-gray-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search users..."
              className="w-full h-11 pl-11 pr-10 rounded-xl bg-white/95 backdrop-blur-sm text-[14px] text-gray-700 placeholder:text-gray-400 outline-none border-0 shadow-lg shadow-cyan-600/20 focus:ring-2 focus:ring-white/40 transition-all"
              onChange={(e) => {
                setInput(e.target.value);
                if (!search) setSearch(true);
              }}
              onFocus={() => setSearch(true)}
              value={input}
            />
            {input.length > 0 && (
              <button
                onClick={() => {
                  setInput("");
                  dispatch(setSearchData([]));
                }}
                className="absolute right-3 p-0.5 rounded-full hover:bg-gray-100 transition-colors"
              >
                <RxCross2 className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>

          {/* Search results dropdown */}
          {search && input.length > 0 && (
            <div className="absolute top-[52px] left-0 w-full bg-white rounded-xl shadow-2xl border border-gray-100 max-h-[320px] overflow-y-auto z-[200] animate-in slide-in-from-top-2 duration-200">
              {searchData?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                  <IoIosSearch className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-sm">No users found</p>
                </div>
              ) : (
                searchData?.map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-cyan-50 cursor-pointer transition-colors border-b border-gray-50 last:border-0"
                    onClick={() => {
                      handleSelectUser(user);
                      setInput("");
                      setSearch(false);
                    }}
                  >
                    <div className="relative flex-shrink-0">
                      <div className="w-10 h-10 rounded-full overflow-hidden ring-1 ring-gray-200">
                        <img src={user.image || dp} alt="" className="w-full h-full object-cover" />
                      </div>
                      {onlineUsers?.includes(user._id) && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-gray-800 truncate">
                        {user.name || user.userName}
                      </h3>
                      <p className="text-xs text-gray-400 truncate">
                        {onlineUsers?.includes(user._id) ? 'Online' : 'Offline'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* ===== ONLINE USERS STRIP ===== */}
      {onlineOtherUsers.length > 0 && (
        <div className="flex-shrink-0 px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Online — {onlineOtherUsers.length}
            </span>
          </div>
          <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none">
            {onlineOtherUsers.map((user) => (
              <div
                key={user._id}
                className="flex flex-col items-center gap-1.5 cursor-pointer group flex-shrink-0"
                onClick={() => handleSelectUser(user)}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-green-200 group-hover:ring-green-400 shadow-md transition-all group-hover:scale-105">
                    <img src={user.image || dp} alt="" className="w-full h-full object-cover" />
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full" />
                </div>
                <span className="text-[10px] text-gray-500 font-medium truncate max-w-[56px] text-center">
                  {user.name?.split(' ')[0] || 'User'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== CONVERSATIONS LIST ===== */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <HiOutlineUsers className="w-4 h-4 text-gray-400" />
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              All Conversations
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-cyan-500 bg-cyan-50 px-2 py-0.5 rounded-full">
            {otherUsers?.length || 0}
          </span>
        </div>

        <div className="px-3 pb-4 space-y-1">
          {otherUsers?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <HiOutlineUsers className="w-12 h-12 mb-3 opacity-40" />
              <p className="text-sm font-medium">No conversations yet</p>
              <p className="text-xs mt-1">Search for users to start chatting</p>
            </div>
          ) : (
            otherUsers?.map((user) => (
              <div
                key={user._id}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200 group
                  ${selectedUser?._id === user._id
                    ? 'bg-cyan-50 border border-cyan-100 shadow-sm'
                    : 'hover:bg-gray-50 border border-transparent'
                  }`}
                onClick={() => handleSelectUser(user)}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div className={`w-12 h-12 rounded-full overflow-hidden shadow-md transition-all
                    ${selectedUser?._id === user._id ? 'ring-2 ring-cyan-300' : 'ring-1 ring-gray-200 group-hover:ring-cyan-200'}`}
                  >
                    <img src={user.image || dp} alt="" className="w-full h-full object-cover" />
                  </div>
                  {onlineUsers?.includes(user._id) && (
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-400 border-2 border-white rounded-full shadow-sm" />
                  )}
                </div>

                {/* User info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-[15px] font-semibold truncate ${selectedUser?._id === user._id ? 'text-cyan-700' : 'text-gray-800'}`}>
                            {user.name || user.userName}
                        </h3>

                    {/* WhatsApp-style unread message count */}
                    {unreadCounts[user._id] > 0 && selectedUser?._id !== user._id && (
                      <span className="ml-2 min-w-[20px] h-5 px-1.5 rounded-full bg-green-500 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                        {unreadCounts[user._id] > 99 ? '99+' : unreadCounts[user._id]}
                      </span>
                    )}

                    {/* Optional: last message time */}
                    {/* <span className="text-[10px] text-gray-400 flex-shrink-0">2m ago</span> */}
                </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${onlineUsers?.includes(user._id) ? 'bg-green-400' : 'bg-gray-300'}`} />
                    <p className="text-xs text-gray-400 truncate">
                      {onlineUsers?.includes(user._id) ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>

                {/* Arrow indicator on hover */}
                <div className={`flex-shrink-0 transition-opacity ${
                  selectedUser?._id === user._id
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-100'
                }`}>
                  <svg
                    className="w-4 h-4 text-cyan-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.25 4.5l7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ===== BOTTOM BAR ===== */}
      <div className="flex-shrink-0 px-5 py-3 border-t border-gray-100 bg-gray-50/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-[11px] text-gray-400 font-medium">
              {onlineOtherUsers.length} user{onlineOtherUsers.length !== 1 ? 's' : ''} online
            </span>
          </div>
          <span className="text-[10px] text-gray-300 font-medium">
            Chatly v1.0
          </span>
        </div>
      </div>
    </div>
  );
}

export default SideBar;