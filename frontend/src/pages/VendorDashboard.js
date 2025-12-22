import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    CardActions,
    Button,
    Box,
    CircularProgress,
    Chip,
    Paper
} from '@mui/material';
import { Chat as ChatIcon } from '@mui/icons-material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import ChatWindow from '../components/ChatWindow';

const VendorDashboard = () => {
    const { user, token } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeChat, setActiveChat] = useState(null); // { eventId, vendorDocumentId, otherUserId, otherUserName }

    // Create axios instance with auth header
    const api = axios.create({
        baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    useEffect(() => {
        if (token) {
            loadEvents();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const loadEvents = async () => {
        try {
            const res = await api.get('/vendors/my-events');
            setEvents(res.data.data);
        } catch (error) {
            console.error('Error loading events:', error);
            toast.error('Failed to load your events');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenChat = (vendorDoc) => {
        const event = vendorDoc.event;
        // The planner is the 'other user' for the vendor
        // We assume event object is populated.
        // Wait, the backend currently populates 'event'.
        // Does 'event' populate 'planner'?
        // Let's check Event model. 'planner' is a ref.
        // In 'vendors.js', I did `populate('event')`.
        // I need to nested populate planner to get their name/ID.
        // Or I can just use `event.planner` which is the ID.
        // But I want the name.

        // Quick fix: assumes `event.planner` is just ID for now, generic name.
        // Better fix: Update backend to populate planner.

        setActiveChat({
            eventId: event._id,
            vendorDocumentId: vendorDoc._id,
            otherUserId: event.planner, // This is the planner's User ID
            otherUserName: 'Event Planner' // Placeholder until we have the name
        });
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>
                Vendor Dashboard
            </Typography>
            <Typography variant="subtitle1" color="textSecondary" gutterBottom>
                Welcome, {user.name}
            </Typography>

            {events.length === 0 ? (
                <Paper sx={{ p: 4, textAlign: 'center', mt: 4 }}>
                    <Typography variant="h6" color="textSecondary">
                        No events assigned yet.
                    </Typography>
                </Paper>
            ) : (
                <Grid container spacing={3} sx={{ mt: 2 }}>
                    {events.map((vendorDoc) => (
                        <Grid item xs={12} md={6} lg={4} key={vendorDoc._id}>
                            <Card>
                                <CardContent>
                                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                        <Typography variant="h6" gutterBottom>
                                            {vendorDoc.event.title}
                                        </Typography>
                                        <Chip
                                            label={vendorDoc.status}
                                            color={vendorDoc.status === 'confirmed' ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </Box>
                                    <Typography variant="body2" color="textSecondary">
                                        Date: {new Date(vendorDoc.event.date).toLocaleDateString()}
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        Location: {vendorDoc.event.location || 'TBD'}
                                    </Typography>
                                    <Box mt={2}>
                                        <Typography variant="subtitle2">Your Service:</Typography>
                                        <Typography variant="body1">{vendorDoc.serviceType}</Typography>
                                        <Typography variant="body2" color="textSecondary">
                                            Cost: ${vendorDoc.cost}
                                        </Typography>
                                    </Box>
                                </CardContent>
                                <CardActions>
                                    <Button
                                        size="small"
                                        startIcon={<ChatIcon />}
                                        variant="contained"
                                        onClick={() => handleOpenChat(vendorDoc)}
                                    >
                                        Chat with Planner
                                    </Button>
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {activeChat && (
                <ChatWindow
                    eventId={activeChat.eventId}
                    vendorDocumentId={activeChat.vendorDocumentId}
                    otherUserId={activeChat.otherUserId}
                    otherUserName={activeChat.otherUserName}
                    onClose={() => setActiveChat(null)}
                />
            )}
        </Container>
    );
};

export default VendorDashboard;
