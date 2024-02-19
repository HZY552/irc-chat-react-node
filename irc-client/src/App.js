import React from 'react';
import { BrowserRouter, Route, Routes } from "react-router-dom";
import ChannelComponent from "./Component/ChannelComponent";
import Commands from "./Component/Commands";
import IndexComponent from "./Component/IndexComponent";
import LoginComponent from "./Component/LoginComponent";
import LogoutComponent from "./Component/LogoutComponent";
import Recherche from './Component/Recherche';
import RegisterComponent from "./Component/RegisterComponent";
import UserProfile from './Component/userprofile';
import { UserProvider } from "./auth/UserContext";
import SocketProvider from "./socket/SocketProvider";

function App() {
  return (
    <UserProvider>
        <div className="App h-100-f">
          <SocketProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<IndexComponent />}></Route>
                <Route path="/register" element={<RegisterComponent />} />
                <Route path="/login" element={<LoginComponent />} />
                <Route path="/channels" element = {<ChannelComponent />} />
                <Route path="/logout" element = {<LogoutComponent />} />
                <Route path="/commands" element = {<Commands />} />
                <Route path="/profile" element = {<UserProfile />} />
                <Route path="/recherche" element = {<Recherche />} />
              </Routes>
            </BrowserRouter>
          </SocketProvider>
        </div>
      </UserProvider>
    
  );
}

export default App;

