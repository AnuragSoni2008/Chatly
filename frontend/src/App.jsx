import React, { useEffect, useRef } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import getCurrentUser from './customHooks/getCurrentUser'
import { useDispatch, useSelector } from 'react-redux'
import Home from './pages/Home'
import Profile from './pages/Profile'
import getOtherUsers from './customHooks/getOtherUsers'
import { connectSocket, disconnectSocket } from "./socket"
import { setOnlineUsers, incrementUnread } from './redux/userSlice'

function App() {
  getCurrentUser()
  getOtherUsers()

  const { userData, selectedUser } = useSelector(state => state.user)
  const dispatch = useDispatch()
  const selectedUserRef = useRef(selectedUser)

  // Keep the latest selected chat available to the socket listener
  // without reconnecting the socket every time the chat changes.
  useEffect(() => {
    selectedUserRef.current = selectedUser
  }, [selectedUser])

  useEffect(() => {
    if (!userData) return;

    const socket = connectSocket(userData._id);

    const handleOnlineUsers = (users) => {
      dispatch(setOnlineUsers(users));
    };

    const handleNewMessage = (message) => {
      // If this conversation is currently open, it is not unread.
      if (selectedUserRef.current?._id === message.sender) {
        return;
      }

      // Message came from another user while their chat is not open.
      dispatch(incrementUnread(message.sender));
    };

    socket.on("getOnlineUsers", handleOnlineUsers);
    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("getOnlineUsers", handleOnlineUsers);
      socket.off("newMessage", handleNewMessage);
      disconnectSocket();
    };
  }, [userData, dispatch]);

  return (
    <Routes>
      <Route
        path='/login'
        element={!userData ? <Login /> : <Navigate to="/" />}
      />

      <Route
        path='/signup'
        element={!userData ? <SignUp /> : <Navigate to="/profile" />}
      />

      <Route
        path='/'
        element={userData ? <Home /> : <Navigate to="/login" />}
      />

      <Route
        path='/profile'
        element={userData ? <Profile /> : <Navigate to="/signup" />}
      />
    </Routes>
  )
}

export default App
