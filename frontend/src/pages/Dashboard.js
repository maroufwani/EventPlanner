import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Typography,
  Box,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  CircularProgress
} from '@mui/material';
import { Add as AddIcon, Event as EventIcon, Delete as DeleteIcon, Edit as EditIcon, TrendingUp, People, Schedule, CheckCircle } from '@mui/icons-material';
import { getEvents, createEvent, deleteEvent, updateEvent, getEventStats } from '../services/eventService';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    category: 'other'
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [eventsRes, statsRes] = await Promise.all([
        getEvents({ sortBy: 'date', order: 'asc' }),
        getEventStats()
      ]);
      setEvents(eventsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (event = null) => {
    if (event) {
      setEditingEvent(event._id);
      // Safely handle date formatting
      let formattedDate = '';
      try {
        if (event.date) {
          formattedDate = format(new Date(event.date), 'yyyy-MM-dd');
        }
      } catch (error) {
        console.error('Date formatting error:', error);
      }
      
      setFormData({
        title: event.title,
        description: event.description || '',
        date: formattedDate,
        location: event.location || '',
        category: event.category
      });
    } else {
      setEditingEvent(null);
      setFormData({
        title: '',
        description: '',
        date: '',
        location: '',
        category: 'other'
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      date: '',
      location: '',
      category: 'other'
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    try {
      if (editingEvent) {
        await updateEvent(editingEvent, formData);
        toast.success('Event updated successfully');
      } else {
        await createEvent(formData);
        toast.success('Event created successfully');
      }
      handleCloseDialog();
      loadDashboardData();
    } catch (error) {
      toast.error(editingEvent ? 'Failed to update event' : 'Failed to create event');
    }
  };

  const handleDeleteEvent = async (eventId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this event? This will delete all associated data.')) return;
    
    try {
      await deleteEvent(eventId);
      toast.success('Event deleted successfully');
      loadDashboardData();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      planning: 'info',
      confirmed: 'success',
      ongoing: 'warning',
      completed: 'default',
      archived: 'default'
    };
    return colors[status] || 'default';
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
      {stats && (
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card component={motion.div} whileHover={{ y: -5 }} elevation={2}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="overline">
                      Total Events
                    </Typography>
                    <Typography variant="h4">{stats.total}</Typography>
                  </Box>
                  <EventIcon color="primary" sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card component={motion.div} whileHover={{ y: -5 }} elevation={2}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="overline">
                      Upcoming
                    </Typography>
                    <Typography variant="h4">{stats.upcoming}</Typography>
                  </Box>
                  <Schedule color="secondary" sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card component={motion.div} whileHover={{ y: -5 }} elevation={2}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="overline">
                      Total Guests
                    </Typography>
                    <Typography variant="h4">{stats.totalGuests}</Typography>
                  </Box>
                  <People color="success" sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card component={motion.div} whileHover={{ y: -5 }} elevation={2}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="overline">
                      Completed
                    </Typography>
                    <Typography variant="h4">{stats.completed}</Typography>
                  </Box>
                  <CheckCircle color="info" sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            My Events
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Manage and organize all your events in one place
          </Typography>
        </Box>

        {events.length === 0 ? (
          <Box textAlign="center" py={8}>
            <EventIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="textSecondary" gutterBottom>
              No events yet
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              Create your first event to get started
            </Typography>
            <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={handleOpenDialog}>
              Create Event
            </Button>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {events.map((event) => (
              <Grid item xs={12} sm={6} md={4} key={event._id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ mb: 2 }}>
                      <Chip
                        label={event.status}
                        color={getStatusColor(event.status)}
                        size="small"
                      />
                    </Box>
                    <Typography variant="h6" gutterBottom>
                      {event.title}
                    </Typography>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      {format(new Date(event.date), 'MMMM dd, yyyy')}
                    </Typography>
                    {event.location && (
                      <Typography variant="body2" color="textSecondary">
                        📍 {event.location}
                      </Typography>
                    )}
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {event.confirmedAttendees} / {event.attendeeCount} guests confirmed
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ justifyContent: 'space-between' }}>
                    <Button size="small" onClick={() => navigate(`/events/${event._id}`)}>
                      View Details
                    </Button>
                    <Box>
                      <Button size="small" startIcon={<EditIcon />} onClick={(e) => { e.stopPropagation(); handleOpenDialog(event); }}>
                        Edit
                      </Button>
                      <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={(e) => handleDeleteEvent(event._id, e)}>
                        Delete
                      </Button>
                    </Box>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        <Fab
          color="primary"
          aria-label="add"
          sx={{ position: 'fixed', bottom: 24, right: 24 }}
          onClick={handleOpenDialog}
        >
          <AddIcon />
        </Fab>

        {/* Create/Edit Event Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>{editingEvent ? 'Edit Event' : 'Create New Event'}</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <TextField
                fullWidth
                label="Event Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                margin="normal"
              />
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={3}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Date"
                name="date"
                type="datetime-local"
                value={formData.date}
                onChange={handleChange}
                required
                margin="normal"
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                fullWidth
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                margin="normal"
              />
              <TextField
                fullWidth
                select
                label="Category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                margin="normal"
              >
                <MenuItem value="wedding">Wedding</MenuItem>
                <MenuItem value="conference">Conference</MenuItem>
                <MenuItem value="birthday">Birthday</MenuItem>
                <MenuItem value="corporate">Corporate</MenuItem>
                <MenuItem value="workshop">Workshop</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </TextField>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained" disabled={!formData.title || !formData.date}>
              {editingEvent ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
  );
};

export default Dashboard;
