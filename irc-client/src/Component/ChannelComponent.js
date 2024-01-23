import React from 'react';

function ChannelMessages({ channelMessages }) {
    return (
        <div>
            {Object.keys(channelMessages).map((channel) => (
                <div key={channel}>
                    <h1>{channel} Channel Messages:</h1>
                    <ul>
                        {channelMessages[channel].map((message, index) => (
                            <li key={index}>
                                <strong>{message.sender}:</strong> {message.content}
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

export default ChannelMessages;