import React, { useEffect, useState } from 'react';
import { get_user_nickname_by_id } from '../auth/GetUserInfo';

const NicknameDisplay = ({ userId, token }) => {
    const [nickname, setNickname] = useState('');

    useEffect(() => {
        const fetchNickname = async () => {
            try {
                const data = await get_user_nickname_by_id(token, userId);
                setNickname(data);
            } catch (error) {
                console.error("Failed to fetch nickname", error);
            }
        };

        if (userId) {
            fetchNickname();
        }
    }, [userId, token]);

    return <span style={{color:"blue"}}>{nickname}</span>;
};

export default NicknameDisplay;
