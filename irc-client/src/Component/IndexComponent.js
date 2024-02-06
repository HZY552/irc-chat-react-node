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

                <Default></Default>

    );
}

export default Index;