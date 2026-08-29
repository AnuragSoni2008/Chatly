# Chatly 💬

Chatly is a full-stack real-time messaging application that enables users to communicate through one-to-one conversations with support for real-time messages, image sharing, online presence, and profile management.

## ✨ Features

- 🔐 User registration and login
- 🔑 JWT-based authentication with HTTP-only cookies
- 💬 Real-time one-to-one messaging
- ⚡ Real-time message delivery using Socket.IO
- 🟢 Online user presence
- 🖼️ Image sharing in conversations
- ☁️ Cloudinary-based image storage
- 🔎 Search users by username
- 👤 Profile management
- 🕒 Persistent message history
- 📅 Dynamic message date separators
- 📱 Responsive chat interface

## 🛠️ Tech Stack

### Frontend

- React
- Vite
- Redux Toolkit
- React Router
- Axios
- Tailwind CSS
- Socket.IO Client

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.IO
- JWT
- bcrypt
- Multer
- Cloudinary

## 🏗️ Architecture

```text
                         Chatly
                           │
             ┌─────────────┴─────────────┐
             │                           │
      React Frontend              Node.js + Express
             │                           │
             │                       REST APIs
             │                           │
             │                       Socket.IO
             │                           │
             └─────────────┬─────────────┘
                           │
                 ┌─────────┴─────────┐
                 │                   │
              MongoDB            Cloudinary
                 │                   │
           Message Storage       Image Storage
```

## 📸 Screenshots

### 🔐 Login

![Chatly Login](screenshots/login.png)

### 📝 Sign Up

![Chatly Sign Up](screenshots/signup.png)

### 🏠 Home Screen

![Chatly Home Screen](screenshots/homescreen.png)

### 💬 Chat Interface

![Chatly Chat Interface](screenshots/chat.png)

### 👤 Profile

![Chatly Profile](screenshots/profile.png)