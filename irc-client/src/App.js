import React from 'react';
import { BrowserRouter, Route, Routes } from "react-router-dom";
import ChannelComponent from "./Component/ChannelComponent";
import IndexComponent from "./Component/IndexComponent";
import LoginComponent from "./Component/LoginComponent";
import LogoutComponent from "./Component/LogoutComponent";
import RegisterComponent from "./Component/RegisterComponent";


// const SERVER = "http://localhost:4000";

function App() {

  
  
  return (
    <div className="App h-100-f">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<IndexComponent />}></Route>
          <Route path="/register" element={<RegisterComponent />} />
          <Route path="/login" element={<LoginComponent />} />
          <Route path="/channels" element = {<ChannelComponent />} />
          <Route path="/logout" element = {<LogoutComponent />} />
        </Routes>
      </BrowserRouter>
    </div>

  );
}

export default App;

