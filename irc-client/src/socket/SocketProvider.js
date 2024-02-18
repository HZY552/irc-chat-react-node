// SocketProvider.js
import Cookies from 'js-cookie';
import React, { createContext, useEffect, useRef } from 'react';
import io from 'socket.io-client';

export const SocketContext = createContext();

const SERVER = "http://localhost:4000";

const SocketProvider = ({ children }) => {
    const socket = useRef(null);

    useEffect(() => {
        const token = Cookies.get("_token");
        if (token) {
            socket.current = io(SERVER);

            console.log("Socket initialized");

            return () => {
                if (socket.current) socket.current.disconnect();
            };
        }
    }, []);

    return (
        <SocketContext.Provider value={socket.current}>
            {children}
        </SocketContext.Provider>
    );
};

export default SocketProvider;
