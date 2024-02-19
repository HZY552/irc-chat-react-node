import axios from 'axios';


export const get_user_nickname = async (token) => {
    const response = await axios.post("http://localhost:4000/get_user_nickname",{},{
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data.nickname;
}

export const get_user_nickname_by_id = async (token, id) => {
    const response = await axios.post("http://localhost:4000/get_user_nicknameById",{
        id : id
    },{
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data.nickname;
}

export const get_user_id = async (token) => {
    const response = await axios.post("http://localhost:4000/get_userId",{},{
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}

export const get_user_id_by_nickname = async (token, nc) => {
    const response = await axios.post("http://localhost:4000/get_userIdByNickname",{ nickname : nc },{
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}

export const get_user_channels = async (token) => {
    const response = await axios.post("http://localhost:4000/user/get_user_channels",{},{
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}

export const update_user_nickname = async (token, nickname) => {
    const response = await axios.post("http://localhost:4000/update_user_nickname", { nickname : nickname},{
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data.message;
}

export const get_all_user_nickname = async (token,key) => {
    const response = await axios.post("http://localhost:4000/user/get_all_user_nickname",{key:key},{
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return response.data;
}
