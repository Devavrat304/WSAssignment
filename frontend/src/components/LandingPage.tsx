import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const LandingPage: React.FC = () => {
    const [roomIdInput, setRoomIdInput] = useState('');
    const navigate = useNavigate();

    const createRoom = async () => {
        try {
            const response = await axios.post('http://localhost:8000/rooms');
            navigate(`/room/${response.data.id}`);
        } catch (error) {
            console.error('Error creating room:', error);
            alert('Failed to create room');
        }
    };

    const joinRoom = () => {
        if (roomIdInput.trim()) {
            navigate(`/room/${roomIdInput.trim()}`);
        } else {
            alert('Please enter a Room ID');
        }
    };

    return (
        <div className="container">
            <h2>Welcome to Real-Time Collaboration</h2>
            <p>Create a new room or join an existing one to start coding together.</p>

            <div className="actions">
                <button onClick={createRoom}>Create New Room</button>
            </div>

            <div className="actions" style={{ marginTop: '30px' }}>
                <input
                    type="text"
                    placeholder="Enter Room ID"
                    value={roomIdInput}
                    onChange={(e) => setRoomIdInput(e.target.value)}
                />
                <button onClick={joinRoom}>Join Room</button>
            </div>
        </div>
    );
};

export default LandingPage;
