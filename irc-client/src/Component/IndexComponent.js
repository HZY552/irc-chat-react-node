import Cookies from "js-cookie";
import { default as React, useEffect } from "react";
import Default from "./MainComponent/Default";

function Index() {
    const get_user_info = () => {
        const userid = Cookies.get("userId");
        console.log(userid);
    };

    useEffect(() => {
        get_user_info();
    }, []);

    return (
        <div className="d-flex flex-row justify-content-center align-content-center w-100-f background-main">
            <div className="list-channel">list-channel</div>
            <div className="w-100">
                <Default></Default>
            </div>
        </div>
    );
}

export default Index;