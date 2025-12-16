import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  People as PeopleIcon,
  Business as BusinessIcon,
  AttachMoney as MoneyIcon,
  Timeline as TimelineIcon,
  EventSeat as SeatIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { getEvent } from '../services/eventService';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadEvent = async () => {
    try {
      const response = await getEvent(id);
      setEvent(response.data);
    } catch (error) {
      toast.error('Failed to load event details');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mb: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')} sx={{ mb: 2 }}>
          Back to Dashboard
        </Button>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Box sx={{ mb: 2 }}>
            <Chip label={event.status} color="primary" />
            <Chip label={event.category} sx={{ ml: 1 }} />
          </Box>
          <Typography variant="h4" gutterBottom>
            {event.title}
          </Typography>
          <Typography variant="body1" color="textSecondary" paragraph>
            {event.description || 'No description provided'}
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="textSecondary">
                <strong>Date:</strong> {format(new Date(event.date), 'MMMM dd, yyyy h:mm a')}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="textSecondary">
                <strong>Location:</strong> {event.location || 'TBD'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="textSecondary">
                <strong>Total Guests:</strong> {event.attendeeCount}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="textSecondary">
                <strong>Confirmed:</strong> {event.confirmedAttendees}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={4}>
            <Paper sx={{ p: 3, textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate(`/events/${id}/guests`)}>
              <PeopleIcon sx={{ fontSize: 60, color: 'primary.main', mb: 1 }} />
              <Typography variant="h6">Guest List</Typography>
              <Typography variant="body2" color="textSecondary">
                Manage guests and RSVPs
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Paper sx={{ p: 3, textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate(`/events/${id}/vendors`)}>
              <BusinessIcon sx={{ fontSize: 60, color: 'primary.main', mb: 1 }} />
              <Typography variant="h6">Vendors</Typography>
              <Typography variant="body2" color="textSecondary">
                Coordinate with vendors
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Paper sx={{ p: 3, textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate(`/events/${id}/budget`)}>
              <MoneyIcon sx={{ fontSize: 60, color: 'primary.main', mb: 1 }} />
              <Typography variant="h6">Budget</Typography>
              <Typography variant="body2" color="textSecondary">
                Track expenses
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Paper sx={{ p: 3, textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate(`/events/${id}/timeline`)}>
              <TimelineIcon sx={{ fontSize: 60, color: 'primary.main', mb: 1 }} />
              <Typography variant="h6">Timeline</Typography>
              <Typography variant="body2" color="textSecondary">
                Manage milestones
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Paper sx={{ p: 3, textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate(`/events/${id}/seating`)}>
              <SeatIcon sx={{ fontSize: 60, color: 'primary.main', mb: 1 }} />
              <Typography variant="h6">Seating Chart</Typography>
              <Typography variant="body2" color="textSecondary">
                Plan seating arrangements
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Container>
  );
};

export default EventDetails;
