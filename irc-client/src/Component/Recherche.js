import Cookies from "js-cookie";
import React from "react";
import { get_all_user_nickname } from "../auth/GetUserInfo";
import { get_all_channel_by_name } from "../channel/channelFunction";


function Recherche() {
    const token = Cookies.get("_token");
    const [key, setKey] = React.useState("");
    const [listChannel, setListChannel] = React.useState([]);
    const [listUser, setListUser] = React.useState([]);

    const find = async () => {
        get_all_user_nickname(token,key).then(data => {
            setListUser(data);
        }).catch(error => {
            alert(error);
        });

        get_all_channel_by_name(token,key).then(data => {
            setListChannel(data);
        }).catch(error => {
            alert(error);
        });
    };

    const findKey = (e) => {
        setKey(e.target.value);
    };


    return (
        <div className="w-50 mt-2" style={{margin: "0 auto"}}>
            <div className="d-flex w-100 p-2 flex-column">
                <h1>Recherche</h1>
                <div className="d-flex w-100 p-2 flex-row gap-2">
                    <input type="text" className="form-control" placeholder="Recherche" value={key} onChange={findKey}/>
                    <button className="btn btn-primary ml-2" onClick={find}>Recherche</button>
                </div>
            </div>
            <div>
                <div className="my-3 p-3 bg-body rounded shadow-sm">
                    <h6 className="border-bottom pb-2 mb-0">Users</h6>
                    {listUser.map((user, index) => {
                        return (
                            <div className="d-flex text-body-secondary pt-3" key={index}>
                                <svg className="bd-placeholder-img flex-shrink-0 me-2 rounded" width="32" height="32" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder: 32x32" preserveAspectRatio="xMidYMid slice" focusable="false">
                                    <title>Placeholder</title>
                                    <rect width="100%" height="100%" fill="#007bff"></rect>
                                    <text x="50%" y="50%" fill="#007bff" dy=".3em">32x32</text>
                                </svg>
                                <div className="pb-3 mb-0 small lh-sm border-bottom w-100">
                                    <div className="d-flex justify-content-between">
                                        <strong className="text-gray-dark">{user}</strong>
                                        <a href={`/commands?command=msg ${user} first msg`}>Add</a>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="my-3 p-3 bg-body rounded shadow-sm">
                    <h6 className="border-bottom pb-2 mb-0">Channel</h6>
                    {listChannel.map((channel, index) => {
                        return (
                            <div className="d-flex text-body-secondary pt-3" key={index}>
                                <svg className="bd-placeholder-img flex-shrink-0 me-2 rounded" width="32" height="32" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder: 32x32" preserveAspectRatio="xMidYMid slice" focusable="false">
                                    <title>Placeholder</title>
                                    <rect width="100%" height="100%" fill="#007bff"></rect>
                                    <text x="50%" y="50%" fill="#007bff" dy=".3em">32x32</text>
                                </svg>
                                <div className="pb-3 mb-0 small lh-sm border-bottom w-100">
                                    <div className="d-flex justify-content-between">
                                        <strong className="text-gray-dark">{channel}</strong>
                                        <a href={`/commands?command=join ${channel}`}>Join</a>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default Recherche;