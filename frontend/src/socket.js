import { io } from "socket.io-client";
import { serverUrl } from "./main";

let socket = null;

export const connectSocket = (userId) => {
    if (!socket) {
        socket = io(serverUrl, {
            query: {
                userId
            }
        });
    }

    return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
    if (socket) {
        socket.close();
        socket = null;
    }
};