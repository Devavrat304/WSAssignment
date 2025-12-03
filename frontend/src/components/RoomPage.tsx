import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from './Editor';
import { useDispatch } from 'react-redux';
import { setRoomId } from '../features/roomSlice';

const RoomPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    useEffect(() => {
        if (id) {
            dispatch(setRoomId(id));
        }
    }, [id, dispatch]);

    if (!id) return <div>Invalid Room ID</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
            <header>
                <h1>Room: {id}</h1>
                <button onClick={() => navigate('/')}>Exit</button>
            </header>
            <div id="editor-container">
                <Editor roomId={id} />
            </div>
        </div>
    );
};

export default RoomPage;
