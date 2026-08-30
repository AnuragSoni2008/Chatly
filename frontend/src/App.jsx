import React, { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import getCurrentUser from './customHooks/getCurrentUser'
import { useDispatch, useSelector } from 'react-redux'
import Home from './pages/Home'
import Profile from './pages/Profile'
import getOtherUsers from './customHooks/getOtherUsers'
import { connectSocket, disconnectSocket } from "./socket"
import { serverUrl } from './main'
import { setOnlineUsers } from './redux/userSlice'

function App() {
  getCurrentUser()
  getOtherUsers()

  let { userData } = useSelector(state => state.user)
  let dispatch = useDispatch()

  useEffect(() => {
    if (!userData) return;

    const socket = connectSocket(userData._id);

    socket.on("getOnlineUsers", (users) => {
        dispatch(setOnlineUsers(users));
    });

    return () => {
        socket.off("getOnlineUsers");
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