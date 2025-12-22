import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Typography,
    TextField,
    IconButton,
    List,
    ListItem,
    Paper,
    CircularProgress
} from '@mui/material';
import { Send as SendIcon, Close as CloseIcon } from '@mui/icons-material';
import { io } from 'socket.io-client';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const ChatWindow = ({ eventId, vendorDocumentId, otherUserId, otherUserName, onClose }) => {
    const { user, token } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef();
    const socket = useRef();

    // Create axios instance with auth header
    const api = axios.create({
        baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    useEffect(() => {
        // Connect to Socket.IO - ensure we use the root URL, not /api
        const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
        const socketUrl = apiUrl.replace('/api', '');

        // Force Websocket transport to avoid polling lag
        socket.current = io(socketUrl, {
            transports: ['websocket'],
            upgrade: false
        });

        socket.current.on('connect', () => {
            // Join room unique to this Event-Vendor relationship
            socket.current.emit('join-vendor-chat', { eventId, vendorId: vendorDocumentId });
        });

        socket.current.on('connect_error', (err) => {
            console.error('Socket connection error:', err);
        });

        // Listen for messages

        // Listen for messages
        socket.current.on('receive-vendor-message', (data) => {
            const incomingMsg = data.message || data;

            setMessages((prev) => {
                // Prevent duplicates if we already added it manually
                if (prev.some(m => m._id === incomingMsg._id)) {
                    return prev;
                }
                return [...prev, incomingMsg];
            });
        });

        return () => {
            socket.current.disconnect();
        };
    }, [eventId, vendorDocumentId]);

    useEffect(() => {
        if (eventId && otherUserId) {
            loadMessages();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [eventId, otherUserId]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const loadMessages = async () => {
        try {
            const res = await api.get(`/messages/${eventId}/${otherUserId}`);
            setMessages(res.data.messages);
        } catch (error) {
            console.error('Error loading messages:', error);
            toast.error('Failed to load chat history');
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim()) return;

        try {
            // 1. Save to DB
            const res = await api.post('/messages', {
                eventId,
                receiverId: otherUserId,
                content: newMessage
            });

            const savedMessage = res.data.message;

            // 2. Emit via Socket
            // We send the FULL saved message so receivers get the ID and timestamp
            socket.current.emit('send-vendor-message', {
                eventId,
                vendorId: vendorDocumentId,
                message: savedMessage
            });

            // 3. Update local UI immediately
            setMessages((prev) => [...prev, savedMessage]);

            setNewMessage('');
        } catch (error) {
            console.error('Error sending message:', error);
            toast.error('Failed to send message');
        }
    };

    return (
        <Paper
            elevation={3}
            sx={{
                height: '500px',
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
                maxWidth: '400px',
                position: 'fixed',
                bottom: 20,
                right: 20,
                zIndex: 1000,
                overflow: 'hidden'
            }}
        >
            {/* Header */}
            <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{otherUserName}</Typography>
                <IconButton size="small" onClick={onClose} sx={{ color: 'white' }}>
                    <CloseIcon />
                </IconButton>
            </Box>

            {/* Messages */}
            <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2, bgcolor: '#f5f5f5' }}>
                {loading ? (
                    <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                        <CircularProgress />
                    </Box>
                ) : (
                    <List>
                        {messages.map((msg, index) => {
                            const isMe = msg.sender === user.id;
                            return (
                                <ListItem key={msg._id || index} sx={{ justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                                    <Paper
                                        sx={{
                                            p: 1.5,
                                            bgcolor: isMe ? 'primary.main' : 'white',
                                            color: isMe ? 'white' : 'text.primary',
                                            maxWidth: '75%',
                                            borderRadius: 2
                                        }}
                                    >
                                        <Typography variant="body1">{msg.content}</Typography>
                                        <Typography variant="caption" sx={{ display: 'block', mt: 0.5, opacity: 0.8, fontSize: '0.7rem', textAlign: 'right' }}>
                                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </Typography>
                                    </Paper>
                                </ListItem>
                            );
                        })}
                        <div ref={scrollRef} />
                    </List>
                )}
            </Box>

            {/* Input */}
            <Box sx={{ p: 2, borderTop: '1px solid #eee', bgcolor: 'white', display: 'flex', gap: 1 }}>
                <TextField
                    fullWidth
                    size="small"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <IconButton color="primary" onClick={handleSendMessage} disabled={!newMessage.trim()}>
                    <SendIcon />
                </IconButton>
            </Box>
        </Paper>
    );
};

export default ChatWindow;
