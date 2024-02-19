import axios from "axios";

export const create_channel = async (token, channel_name) => {
    const response = await axios.post(`http://localhost:4000/channel/create_channel`, {name: channel_name}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data.msg.name;
};

export const get_channel_for_user_list = async(token) => {
    const response = await axios.post(`http://localhost:4000/channel/get_channel_for_user_list`,{}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data.list_channel;
};

export const join_channel = async(token,name) => {
    const response = await axios.post(`http://localhost:4000/channel/join_channel`,{name: name}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data.msg.name;
};

export const quit_channel = async(token,name) => {
    const response = await axios.post(`http://localhost:4000/channel/quit_channel`,{name: name}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response;
};

export const get_channelId_by_name = async(token,name) => {
    const response = await axios.post(`http://localhost:4000/channel/get_channelId_by_name`,{name: name}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data.channel_id;
}

export const get_all_msg_from_channel = async(token,channel_id) => {
    const response = await axios.post(`http://localhost:4000/channel/get_all_msg_from_channel`,{channel_id: channel_id}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}


export const get_all_channel_by_name = async(token,name) => {
    const response = await axios.post(`http://localhost:4000/channel/get_all_channel_by_name`,{key: name}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    
    return response.data;
}

export const get_channel_list = async(token) => {
    const response = await axios.post(`http://localhost:4000/channel/get_channel_list`,{}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data.list_channel;
}

export const get_all_user_by_channel = async(token,channel_name) => {
    const response = await axios.post(`http://localhost:4000/channel/get_all_user_by_channel`,{name: channel_name}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
};

export const delete_channel = async(token,channel_name) => {
    const response = await axios.delete(`http://localhost:4000/channel/delete_channel`, {
        headers: {
            Authorization: `Bearer ${token}`
        },
        data: {
            name: channel_name
        }
    });
    return response;
};
