import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setCode, setConnected } from '../features/roomSlice';
import axios from 'axios';
import { keymap, EditorView, Decoration, WidgetType } from '@codemirror/view';
import { Extension } from '@codemirror/state';

interface EditorProps {
    roomId: string;
}

class GhostTextWidget extends WidgetType {
    constructor(readonly text: string) { super(); }

    toDOM() {
        let span = document.createElement("span");
        span.textContent = this.text;
        span.style.opacity = "0.5";
        span.style.pointerEvents = "none";
        span.style.whiteSpace = "pre";
        return span;
    }
}

const Editor: React.FC<EditorProps> = ({ roomId }) => {
    const dispatch = useDispatch();
    const code = useSelector((state: RootState) => state.room.code);
    const [suggestion, setSuggestion] = useState<string | null>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const typingTimerRef = useRef<NodeJS.Timeout | null>(null);
    const isRemoteUpdate = useRef(false);

    useEffect(() => {
        // Initial fetch
        axios.get(`http://localhost:8000/rooms/${roomId}`)
            .then(res => {
                if (res.data.code_content) {
                    isRemoteUpdate.current = true;
                    dispatch(setCode(res.data.code_content));
                    setTimeout(() => { isRemoteUpdate.current = false; }, 50);
                }
            })
            .catch(err => console.error('Error fetching room:', err));

        // WebSocket setup
        const ws = new WebSocket(`ws://localhost:8000/ws/${roomId}`);
        wsRef.current = ws;

        ws.onopen = () => {
            console.log('Connected to WebSocket');
            dispatch(setConnected(true));
        };

        ws.onmessage = (event) => {
            const newCode = event.data;
            isRemoteUpdate.current = true;
            dispatch(setCode(newCode));
            setTimeout(() => { isRemoteUpdate.current = false; }, 50);
        };

        ws.onclose = () => {
            console.log('Disconnected');
            dispatch(setConnected(false));
        };

        return () => {
            ws.close();
        };
    }, [roomId, dispatch]);

    const onChange = useCallback((val: string, viewUpdate: any) => {
        if (isRemoteUpdate.current) return;

        dispatch(setCode(val));
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(val);
        }

        // Autocomplete logic
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        setSuggestion(null);

        typingTimerRef.current = setTimeout(async () => {
            if (!val.trim()) return;

            const cursor = viewUpdate.state.selection.main.head;

            try {
                const res = await axios.post('http://localhost:8000/autocomplete', {
                    code: val,
                    cursorPosition: cursor,
                    language: 'python'
                });

                if (res.data.suggestion) {
                    setSuggestion(res.data.suggestion);
                }
            } catch (err) {
                console.error('Autocomplete error:', err);
            }
        }, 600);
    }, [dispatch]);

    // Extensions: Ghost text + Keymap
    const extensions = useMemo(() => {
        const exts: Extension[] = [python()];

        // Keymap to accept suggestion
        exts.push(keymap.of([
            {
                key: 'Tab',
                run: (view: EditorView) => {
                    if (suggestion) {
                        view.dispatch({
                            changes: { from: view.state.selection.main.head, insert: suggestion },
                            selection: { anchor: view.state.selection.main.head + suggestion.length }
                        });
                        setSuggestion(null);
                        return true;
                    }
                    return false;
                }
            }
        ]));

        // Ghost text decoration
        if (suggestion) {
            const ghostTheme = EditorView.decorations.of(view => {
                const pos = view.state.selection.main.head;
                const widget = Decoration.widget({
                    widget: new GhostTextWidget(suggestion),
                    side: 1
                });
                return Decoration.set([widget.range(pos)]);
            });
            exts.push(ghostTheme);
        }

        return exts;
    }, [suggestion]);

    return (
        <div style={{ position: 'relative', height: '100%', width: '100%' }}>
            <CodeMirror
                value={code}
                height="100%"
                theme="dark"
                extensions={extensions}
                onChange={onChange}
                basicSetup={{ autocompletion: false }}
            />
        </div>
    );
};

export default Editor;
