import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",

  initialState: {
    userData: null,
    otherUsers: null,
    selectedUser: null,
    onlineUsers: null,
    searchData: null,
    unreadCounts: {}
  },

  reducers: {
    setUserData: (state, action) => {
      state.userData = action.payload;
    },

    setOtherUsers: (state, action) => {
      state.otherUsers = action.payload;
    },

    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
    },

    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },

    setSearchData: (state, action) => {
      state.searchData = action.payload;
    },

    incrementUnread: (state, action) => {
      const userId = action.payload;
      state.unreadCounts[userId] = (state.unreadCounts[userId] || 0) + 1;
    },

    clearUnread: (state, action) => {
      delete state.unreadCounts[action.payload];
    }
  }
});

export const {
  setUserData,
  setOtherUsers,
  setSelectedUser,
  setOnlineUsers,
  setSearchData,
  incrementUnread,
  clearUnread
} = userSlice.actions;

export default userSlice.reducer;
