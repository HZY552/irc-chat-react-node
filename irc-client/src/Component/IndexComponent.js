import Cookies from "js-cookie";
import LocalStorage from "local-storage";
import React, { useEffect, useState } from "react";
import { get_user_id, get_user_nickname } from "../auth/GetUserInfo";
import { useUser } from "../auth/UserContext";
import Channel from "../channel/channel";
import { get_channel_for_user_list, get_channel_list } from "../channel/channelFunction";
import ListChannel from "../channel/listChannel";
import ListMsgPrivate from "../messages/listMsgPrivate";
import MessagePrivate from "../messages/messagePrivate";
import { get_all_msg_private } from "../messages/msgFunction";
import UserBar from "./UserComponent/userBar";
import DisplayAllChannel from "../channel/DisplayAllChannels";


function Index() {
    const [token , setToken] = useState(Cookies.get("_token"));
    const { setUser } = useUser();
    const [user_nickname, setUserNickname] = useState("");
    const [user_id, setUserId] = useState("");
    const [listMsg, setListMsg] = React.useState([]);
    const [listChannel, setListChannel] = React.useState([]);
    const [listAllChannel, setListAllChannel] = React.useState([]);

    const [is_msg, setIsMsg] = React.useState(true);

    

    useEffect(() => {

        const token = Cookies.get("_token");

        const { channel } = parseURL(window.location.href);
        setIsMsg(channel === "private" || window.location.href === "http://localhost:4001/");
        setListAllChannel(LocalStorage.get("listAllChannel"));
        (async () => {

            if (token) {
                setUser(token);
                setToken(token);
            
                await get_user_nickname(token).then(nickname => {
                    setUserNickname(nickname);
                }).catch(error => {
                    alert(error);
                });
    
                await get_user_id(token).then(data => {
                    setUserId(data.user._id);
                    Cookies.set("_id", data.user._id);
                }).catch(error => {
                    alert(error);
                });
    
                await get_all_msg_private(token).then(data => {
                    setListMsg(data);
                    LocalStorage.set("listMsg", data);
                }).catch(error => {
                    alert(error);
                });

                await get_channel_for_user_list(token).then(data => {
                    const list = data.map((channel) => channel.name);
                    setListChannel(list);
                    LocalStorage.set("listChannel", list);
                }).catch(error => {
                    alert(error);
                });
    
            }else{
                window.location.href = "/login";
            }
    
        })();
        
    }, []);

    function parseURL(url) {
        const searchParams = new URLSearchParams(url.split('?')[1]);
        const channel = searchParams.get('channel');

        return {
            channel,
        };
    }

    const recherche = () => {
        window.location.href = "/recherche";
    };

    function islistAllChannelEmpty(list){
        return list == undefined;
    }

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col leftPanelStyle" style={{ background : "#313338" }}>
                    <div className="leftPanelStyle" style={{height : "90vh", display: "flex",flexDirection: "column"}}>
                        <div className="d-flex flex-row justify-content-end mt-2">
                            <button type="button" className="btn btn-primary" onClick={recherche}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="currentColor" className="bi bi-plus-circle" viewBox="0 0 16 16">
                                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
                                    <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4"/>
                                </svg>
                            </button>
                        </div>
                        <ListMsgPrivate listMsg={listMsg}/>
                        <ListChannel listChannel={listChannel}/>
                    </div>
                    <div className="user-b">
                        <UserBar token={token} nickname={user_nickname}/>
                    </div>
                </div>
                <div className="col bg-secondary">
                    {!islistAllChannelEmpty(listAllChannel) && <DisplayAllChannel token={token} id={user_id} nickname={user_nickname}/>}
                    {is_msg && <MessagePrivate token={token} id={user_id} nickname={user_nickname}/>}
                    {!is_msg && <Channel token={token} id={user_id} nickname={user_nickname}/>}
                </div>
            </div>
        </div>
    );
    
}

export default Index;