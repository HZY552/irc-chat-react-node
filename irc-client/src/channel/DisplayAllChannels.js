import React from "react";
import LocalStorage from "local-storage";

function DisplayAllChannels() {
    const [displayAllChannels, setDisplayAllChannels] = React.useState();
    const [display, setDisplay] = React.useState(false);


    React.useEffect(() => {
        setDisplayAllChannels(LocalStorage.get("listAllChannel"));
    }, []);
    
    const handlOnClick = () => {
        LocalStorage.set("listAllChannel", null);
        window.location.href = `/`;
    };

    

    return (
        <div className="center_div">

            <ul>
            {displayAllChannels && displayAllChannels.map((element, index) => (
                <li key={index} className="no-bullet">{element}</li>
            ))}
            </ul>
            <button onClick={handlOnClick} className="list_channel_button"> X </button>


        </div>
    );

};


export default DisplayAllChannels;