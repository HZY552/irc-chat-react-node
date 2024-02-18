import React from "react";

function ListChannel({ listChannel }) {

    const searchParams = new URLSearchParams(window.location.search);
    const currentChannel = searchParams.get("channel");

    const handleMsgClick = (msg) => () => {
        window.location.href = `/?channel=${msg}`;
    };

    return (
        <div id="list-msg-private">
            <h4 className="mt-2 text-white">List Channel</h4>
            <ul className="w-100 d-flex flex-column gap-2 mt-3">
                {listChannel.map((msg, index) => (
                    <button
                        id={msg}
                        key={index}
                        className={`w-100 button-list ${msg === currentChannel ? 'active-channel' : ''}`}
                        onClick={handleMsgClick(msg)}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="currentColor" className="bi bi-collection" viewBox="0 0 16 16">
                            <path d="M2.5 3.5a.5.5 0 0 1 0-1h11a.5.5 0 0 1 0 1zm2-2a.5.5 0 0 1 0-1h7a.5.5 0 0 1 0 1zM0 13a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 16 13V6a1.5 1.5 0 0 0-1.5-1.5h-13A1.5 1.5 0 0 0 0 6zm1.5.5A.5.5 0 0 1 1 13V6a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5z"/>
                        </svg>
                        {msg}
                    </button>
                ))}
            </ul>
        </div>
    );
};

export default ListChannel;