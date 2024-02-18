import axios from "axios";

//get msg

export const get_all_msg_private = async (token) => {
    const response = await axios.post(`http://localhost:4000/message/get_all_msg_private`, {}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data.list_msg;
};

export const get_all_msg_by_user = async (token,user) => {
    const response = await axios.post(`http://localhost:4000/message/get_msg_BySenderOrReceiver`, {
        user : user
    }, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}

export const get_MsgByuserName = async (token,user) => {
    const response = await axios.post(`http://localhost:4000/message/get_msg_BySenderOrReceiver`, {
        user : user
    }, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
};

// send msg

export const send_msg = async (token,messageData) => {
    const response = await axios.post(`http://localhost:4000/message/send_msg_private`, messageData, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return response.data;
};
