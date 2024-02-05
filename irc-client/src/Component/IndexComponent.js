import Cookies from "js-cookie";
import React from "react";
import Default from "./MainComponent/Default";

function Index(){

    const is_new_user = true;

    const get_user_info = () => {
        const user_id = Cookies.get("user_id");
    };

    return (
        <div className="d-flex flex-row justify-content-center align-content-center w-100-f background-main">
            <div className="list-channel">
                list-channel
            </div>
            <div className="w-100">
                <Default></Default>
            </div>
        </div>
    );
}

export default Index;