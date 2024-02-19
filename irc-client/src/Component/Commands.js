import Cookies from "js-cookie";
import LocalStorage from "local-storage";
import { useEffect } from "react";
import io from 'socket.io-client';
import { get_user_id, get_user_id_by_nickname, update_user_nickname } from "../auth/GetUserInfo";
import { create_channel, join_channel, quit_channel, get_channel_list, delete_channel } from "../channel/channelFunction";
import { send_msg } from "../messages/msgFunction";
//import { get_channel_list } from "../../../irc-server/controllers/channelController";

const SERVER = "http://localhost:4000";

function Commands(){

    const socket = io(SERVER);
    const token = Cookies.get("_token");

    function isIncluded(list, value){
        const update_list = [];
        for (var i in list ) {
            if (list[i].includes(value)){
                update_list.push(list[i]);
            }
        }
        return update_list;

    }

    useEffect(() => {
        const searchParams = new URLSearchParams(window.location.href.split('?')[1]);
        const command = searchParams.get('command');
    
        (async () => {
            if (command && command.includes("msg")) {
                const msg_to = command.split(" ")[1];
                const message = command.split(" ")[2];
                const list_msg = LocalStorage.get("listMsg") || [];
    
                if (!list_msg.includes(msg_to)) {
                    list_msg.push(msg_to);
                    LocalStorage.set("listMsg", list_msg);
    
                    const senderData = await get_user_id(token);
                    const receiverData = await get_user_id_by_nickname(token, msg_to);
                    
                    if (senderData && receiverData) {
                        socket.emit("send-private-message", {
                            sender: senderData.user._id,
                            receiver: receiverData.id,
                            content: message,
                            isNew: true,
                        });
    
                        await send_msg(token, {
                            sender: senderData.user._id,
                            receiver: receiverData.id,
                            content: message
                        });
                        
                        setTimeout(() => {
                            window.location.href = `/?channel=private&msgTo=${msg_to}&newChat=true&msg=${message}`;
                        }, 2000);
                    }
                } else {
                    window.location.href = `/?channel=private&msgTo=${msg_to}&newChat=false&msg=${message}`;
                }
            } else {
                // 其他命令的处理
                switch (command.split(" ")[0]) {
                    case "create":
                        (async () => {
                            const res = await create_channel(token, command.split(" ")[1]);
                            console.log(res);
                            window.location.href = `/`;
                        })();
                        break;
                    case "join":
                        (async () => {
                            await join_channel(token, command.split(" ")[1]).then(res => {
                                console.log(res);
                                window.location.href = `/`;
                            }).catch(error => {
                                alert(error);
                            });
                        })();
                        break;
                    case "quit":
                        (async () => {
                            const res = await quit_channel(token, command.split(" ")[1]);
                            window.location.href = `/`;
                        })();
                        break;
                    case "nick":
                        (async () => {
                            const res = await update_user_nickname(token, command.split(" ")[1]);
                            window.location.href = `/profile`;
                        })();
                        break;
                    case "list":
                        (async () => {
                            const res = await get_channel_list(token);
                            if(command.split(" ")[1] === undefined || command.split(" ")[1] === null || command.split(" ")[1] === ""){
                                LocalStorage.set("listAllChannel", res);
                            }else{
                                LocalStorage.set("listAllChannel",isIncluded(res, command.split(" ")[1]));
                            }
                            window.location.href = `/`;
                        })();
                        break;
                    case "delete":
                        (async () => {
                            const res = await delete_channel(token, command.split(" ")[1]);
                            window.location.href = `/`;
                        })();
                        break;
                    default:
                        console.log("command not found");
                        break;
                }
            }
        })();
    }, [token]);

    return (
        null
    );
}

export default Commands;