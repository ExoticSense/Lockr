import React, { createContext, useState } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    // Keep standard JWT auth token in localStorage
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    
    // Master Key (CryptoKey object) is kept strictly in-memory.
    // If the user refreshes the page, they must log in again to derive the key.
    const [masterKey, setMasterKey] = useState(null);

    const login = (newToken, newMasterKey) => {
        setToken(newToken);
        setMasterKey(newMasterKey);
        localStorage.setItem('token', newToken);
    };

    const logout = () => {
        setToken(null);
        setMasterKey(null);
        localStorage.removeItem('token');
    };

    return (
        <AuthContext.Provider value={{ token, masterKey, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
