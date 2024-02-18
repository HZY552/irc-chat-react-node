import Cookies from "js-cookie";
import React, { useEffect } from "react";
import { get_user_channels, get_user_id, get_user_nickname_by_id, update_user_nickname } from "../auth/GetUserInfo";

function UserProfile() {

    const [user, setUser] = React.useState({});
    const [user_nickname, setUserNickname] = React.useState("");
    const [user_id, setUserId] = React.useState("");
    const [list_channels, setListChannels] = React.useState([]);
    const [new_nickname, setNewNickname] = React.useState("");

    useEffect(() => {
        const token = Cookies.get("_token");
        (async () => {
            await get_user_id(token).then(data => {
                setUserId(data.user._id);
                setUser(data.user);
            }).catch(error => {
                console.log(error);
            });

            if (user_id !== "" && user_id !== undefined) {
                get_user_nickname_by_id(token, user_id).then(data => {
                    const nk_name = data.split("#")[0];
                    setUserNickname(nk_name);
                }).catch(error => {
                    console.log(error);
                });
            }

            await get_user_channels(token).then(data => {
                setListChannels(data);
            }).catch(error => {
                console.log(error);
            });
        })();
    }, [user_nickname, user_id]);

    const inputChange = (e) => {
        setNewNickname(e.target.value);
    };

    const changeNickname = () => {
        update_user_nickname(Cookies.get("_token"), new_nickname).then(data => {
            alert(data);
        }).catch(error => {
            alert(error);
        });
    };

    return (
        <div>
            <h1>User Profile</h1>
            <div className="w-50" style={{margin:"0 auto"}}>
                <div className="col-12">
                    <label for="username" class="form-label">Nickname</label>
                    <div className="input-group has-validation">
                    <span className="input-group-text">@</span>
                    <input type="text" className="form-control" id="username" placeholder="Nickname" required onChange={inputChange}/>
                    <span className="input-group-text">{user.nickname}</span>
                        <div className="invalid-feedback">
                            Your nickname is required.
                        </div>
                    </div>
                </div>
                <div className="col-12">
                    <div className="d-flex flex-row mt-2 mb-2 w-100 justify-content-end">
                        <button type="button" className="btn btn-outline-primary" onClick={changeNickname}>Change nickname</button>
                    </div>
                </div>
                <div className="col-12">
                    <label for="email" class="form-label">Email</label>
                    <div className="input-group has-validation">
                        <span className="input-group-text">@</span>
                        <input type="text" className="form-control" id="email" placeholder="Email" required="" disabled value={user.email}/>
                    </div>
                </div>
                <div className="col-12">
                    <hr></hr>
                    <h1 class="h4 mb-0 mt-2 lh-1">List Channels</h1>
                    {list_channels.map((channel, index) => {
                            return (
                                <div class="d-flex text-body-secondary pt-3">
                                    <svg className="bd-placeholder-img flex-shrink-0 me-2 rounded" width="32" height="32" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder: 32x32" preserveAspectRatio="xMidYMid slice" focusable="false"><title>Placeholder</title><rect width="100%" height="100%" fill="#007bff"></rect><text x="50%" y="50%" fill="#007bff" dy=".3em">32x32</text></svg>
                                    <p key={index} class="pb-3 mb-0 small lh-sm border-bottom">
                                        <strong class="d-block text-gray-dark">{channel.name}</strong>
                                        Some representative placeholder content, with some information about this user. Imagine this being some sort of status update, perhaps?
                                    </p>
                                </div>
                            );
                        })}
                        <hr></hr>
                </div>
            </div>
            
        </div>
    );
}

export default UserProfile;