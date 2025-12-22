import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Button,
  Typography,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  CircularProgress,
  IconButton
} from '@mui/material';
import { Add as AddIcon, Event as EventIcon, Delete as DeleteIcon, Edit as EditIcon, TrendingUp, People, Schedule, CheckCircle, Close as CloseIcon } from '@mui/icons-material';
import { getEvents, createEvent, deleteEvent, updateEvent, getEventStats } from '../services/eventService';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    location: ''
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
      let formattedDate = '';
      try {
        if (event.date) {
          formattedDate = format(new Date(event.date), "yyyy-MM-dd'T'HH:mm");
        }
      } catch (error) {
        console.error('Date formatting error:', error);
      }

      setFormData({
        title: event.title,
        date: formattedDate,
        location: event.location || ''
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
      date: '',
      location: ''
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

  const getStatusStyles = (status) => {
    const styles = {
      planning: {
        bgcolor: 'rgba(79, 70, 229, 0.1)',
        color: '#4f46e5',
        border: '1px solid rgba(79, 70, 229, 0.2)'
      },
      confirmed: {
        bgcolor: 'rgba(16, 185, 129, 0.1)',
        color: '#10b981',
        border: '1px solid rgba(16, 185, 129, 0.2)'
      },
      ongoing: {
        bgcolor: 'rgba(245, 158, 11, 0.1)',
        color: '#f59e0b',
        border: '1px solid rgba(245, 158, 11, 0.2)'
      },
      completed: {
        bgcolor: 'rgba(59, 130, 246, 0.1)',
        color: '#3b82f6',
        border: '1px solid rgba(59, 130, 246, 0.2)'
      },
      cancelled: {
        bgcolor: 'rgba(239, 68, 68, 0.1)',
        color: '#ef4444',
        border: '1px solid rgba(239, 68, 68, 0.2)'
      }
    };
    return styles[status.toLowerCase()] || {
      bgcolor: 'rgba(100, 116, 139, 0.1)',
      color: '#64748b',
      border: '1px solid rgba(100, 116, 139, 0.2)'
    };
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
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
    <Container maxWidth="lg" sx={{ mb: 8 }}>
      <Box sx={{ mb: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'end' }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 1, background: 'linear-gradient(45deg, #1e293b, #475569)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Dashboard
          </Typography>
          <Typography variant="h6" color="textSecondary" sx={{ fontWeight: 500 }}>
            Overview of your events
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          sx={{
            borderRadius: '50px',
            px: 4,
            background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
            boxShadow: '0 10px 20px -5px rgba(79, 70, 229, 0.4)'
          }}
        >
          New Event
        </Button>
      </Box>

      {stats && (
        <Grid container spacing={3} sx={{ mb: 6 }} component={motion.div} variants={containerVariants} initial="hidden" animate="visible">
          <Grid item xs={12} sm={6} md={3} component={motion.div} variants={itemVariants}>
            <Box className="glass-card" sx={{ p: 3, borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="textSecondary" variant="overline" sx={{ fontWeight: 600 }}>Total Events</Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, color: '#4f46e5' }}>{stats.total}</Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: '16px', background: 'rgba(79, 70, 229, 0.1)' }}>
                <EventIcon sx={{ fontSize: 32, color: '#4f46e5' }} />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3} component={motion.div} variants={itemVariants}>
            <Box className="glass-card" sx={{ p: 3, borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="textSecondary" variant="overline" sx={{ fontWeight: 600 }}>Upcoming</Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, color: '#ec4899' }}>{stats.upcoming}</Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: '16px', background: 'rgba(236, 72, 153, 0.1)' }}>
                <Schedule sx={{ fontSize: 32, color: '#ec4899' }} />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3} component={motion.div} variants={itemVariants}>
            <Box className="glass-card" sx={{ p: 3, borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="textSecondary" variant="overline" sx={{ fontWeight: 600 }}>Guests</Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, color: '#10b981' }}>{stats.totalGuests}</Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: '16px', background: 'rgba(16, 185, 129, 0.1)' }}>
                <People sx={{ fontSize: 32, color: '#10b981' }} />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3} component={motion.div} variants={itemVariants}>
            <Box className="glass-card" sx={{ p: 3, borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="textSecondary" variant="overline" sx={{ fontWeight: 600 }}>Completed</Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, color: '#64748b' }}>{stats.completed}</Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: '16px', background: 'rgba(100, 116, 139, 0.1)' }}>
                <CheckCircle sx={{ fontSize: 32, color: '#64748b' }} />
              </Box>
            </Box>
          </Grid>
        </Grid>
      )}

      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>Your Events</Typography>

      {events.length === 0 ? (
        <Box
          className="glass-panel"
          sx={{
            textAlign: 'center',
            py: 10,
            borderRadius: '24px',
            borderStyle: 'dashed',
            borderWidth: '2px'
          }}
        >
          <EventIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2, opacity: 0.3 }} />
          <Typography variant="h6" color="textSecondary" gutterBottom>
            No events yet
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 4 }}>
            Create your first event to get started managing your plans
          </Typography>
          <Button
            variant="outlined"
            size="large"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{ borderRadius: '50px' }}
          >
            Create Event
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3} component={motion.div} variants={containerVariants} initial="hidden" animate="visible">
          <AnimatePresence>
            {events.map((event) => (
              <Grid item xs={12} sm={6} md={4} key={event._id} component={motion.div} variants={itemVariants} layout>
                <Box
                  className="glass-card"
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: '24px',
                    transition: 'transform 0.2s',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    '&:hover': {
                      transform: 'translateY(-5px)',
                      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
                    }
                  }}
                  onClick={() => navigate(`/events/${event._id}`)}
                >
                  <Box sx={{ p: 3, flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Chip
                        label={event.status}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          borderRadius: '8px',
                          textTransform: 'capitalize',
                          ...getStatusStyles(event.status)
                        }}
                      />
                      <Chip
                        label={event.category}
                        variant="outlined"
                        size="small"
                        sx={{ borderRadius: '8px', textTransform: 'capitalize' }}
                      />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, lineHeight: 1.3 }}>
                      {event.title}
                    </Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Schedule fontSize="small" />
                      {format(new Date(event.date), 'MMM dd, yyyy • h:mm a')}
                    </Typography>
                    {event.location && (
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        📍 {event.location}
                      </Typography>
                    )}

                    <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main' }}>
                        {event.confirmedAttendees} confirmed guests
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ p: 2, background: 'rgba(255,255,255,0.5)', display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={(e) => { e.stopPropagation(); handleOpenDialog(event); }}
                      sx={{ color: 'primary.main', background: 'rgba(79, 70, 229, 0.1)' }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={(e) => handleDeleteEvent(event._id, e)}
                      sx={{ background: 'rgba(239, 68, 68, 0.1)' }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </Grid>
            ))}
          </AnimatePresence>
        </Grid>
      )}

      {/* Create/Edit Event Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          style: { borderRadius: '24px' }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography variant="h5" fontWeight="700">
            {editingEvent ? 'Edit Event' : 'Create New Event'}
          </Typography>
          <IconButton onClick={handleCloseDialog} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ border: 'none' }}>
          <Box sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Event Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              margin="normal"
              variant="outlined"
            />

            <TextField
              fullWidth
              label="Date & Time"
              name="date"
              type="datetime-local"
              value={formData.date}
              onChange={handleChange}
              required
              margin="normal"
              InputLabelProps={{ shrink: true }}
              variant="outlined"
            />
            <TextField
              fullWidth
              label="Location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              margin="normal"
              variant="outlined"
            />

          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseDialog} sx={{ borderRadius: '50px', px: 3 }}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={!formData.title || !formData.date}
            sx={{ borderRadius: '50px', px: 4 }}
          >
            {editingEvent ? 'Update Event' : 'Create Event'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Dashboard;
