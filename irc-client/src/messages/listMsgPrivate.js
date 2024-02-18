import React from "react";

function ListMsgPrivate({ listMsg }) {

    const currentMsgTo = getFullMsgTo();
    console.log(currentMsgTo);

    const handleMsgClick = (msg) => () => {
        window.location.href = `/?channel=private&msgTo=${msg}&newChat=false`;
    };

    function getFullMsgTo() {
        const url = window.location.href;
        const queryParamsAndHash = url.split('?')[1];
        if (!queryParamsAndHash) {
            return '';
        }
        
        const params = queryParamsAndHash.split('&').find(param => param.startsWith('msgTo='));
        if (!params) {
            return '';
        }
        
        const msgToValue = params.split('msgTo=')[1];
        return decodeURIComponent(msgToValue);
    }

    return (
        <div id="list-msg-private">
            <h4 className="mt-2 text-white">List Message Private</h4>
            <ul className="w-100 d-flex flex-column gap-2 mt-3">
                {listMsg.map((msg, index) => (
                    <button
                        id={msg}
                        key={index}
                        className={`w-100 button-list ${msg === currentMsgTo ? 'active-msg' : ''}`}
                        onClick={handleMsgClick(msg)}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-chat" viewBox="0 0 16 16">
                            <path d="..."/>
                        </svg>
                        {msg}
                    </button>
                ))}
            </ul>
        </div>
    );
};

export default ListMsgPrivate;
