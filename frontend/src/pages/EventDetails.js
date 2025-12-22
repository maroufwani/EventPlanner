import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Chip,
  CircularProgress,
  IconButton
} from '@mui/material';
import {
  People as PeopleIcon,
  Business as BusinessIcon,
  AttachMoney as MoneyIcon,
  Timeline as TimelineIcon,
  EventSeat as SeatIcon,
  ArrowBack as ArrowBackIcon,
  LocationOn,
  CalendarMonth,
  Edit as EditIcon
} from '@mui/icons-material';
import { getEvent } from '../services/eventService';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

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
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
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
    return styles[status ? status.toLowerCase() : ''] || {
      bgcolor: 'rgba(100, 116, 139, 0.1)',
      color: '#64748b',
      border: '1px solid rgba(100, 116, 139, 0.2)'
    };
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  const menuItems = [
    { label: 'Guest List', icon: <PeopleIcon fontSize="large" />, path: `/events/${id}/guests`, color: '#ec4899', desc: 'RSVPs & Tracking' },
    { label: 'Vendors', icon: <BusinessIcon fontSize="large" />, path: `/events/${id}/vendors`, color: '#4f46e5', desc: 'Contracts & Services' },
    { label: 'Budget', icon: <MoneyIcon fontSize="large" />, path: `/events/${id}/budget`, color: '#10b981', desc: 'Expenses & Payments' },
    { label: 'Timeline', icon: <TimelineIcon fontSize="large" />, path: `/events/${id}/timeline`, color: '#f59e0b', desc: 'Schedule & Tasks' },
    { label: 'Seating', icon: <SeatIcon fontSize="large" />, path: `/events/${id}/seating`, color: '#6366f1', desc: 'Arrangements' },
  ];

  return (
    <Container maxWidth="lg" sx={{ mb: 8 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/dashboard')}
        sx={{ mb: 4, color: 'text.secondary', '&:hover': { color: 'primary.main', background: 'transparent' } }}
      >
        Back to Dashboard
      </Button>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <Box
          className="glass-panel"
          sx={{
            p: 4,
            mb: 5,
            borderRadius: '24px',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '6px',
              background: 'linear-gradient(90deg, #4f46e5, #ec4899)'
            }}
          />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
            <Box>
              <Box sx={{ mb: 2, display: 'flex', gap: 1 }}>
                <Chip
                  label={event.status}
                  sx={{
                    fontWeight: 600,
                    borderRadius: '8px',
                    textTransform: 'capitalize',
                    ...getStatusStyles(event.status)
                  }}
                />
                <Chip label={event.category} variant="outlined" sx={{ borderRadius: '8px', textTransform: 'capitalize' }} />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800, mb: 2, lineHeight: 1.2 }}>
                {event.title}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '800px', fontSize: '1.1rem' }}>
                {event.description || 'No description provided for this event.'}
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={4} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <CalendarMonth color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight="600">DATE & TIME</Typography>
                  <Typography variant="body1" fontWeight="500">
                    {format(new Date(event.date), 'MMM dd, yyyy')}<br />
                    {format(new Date(event.date), 'h:mm a')}
                  </Typography>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <LocationOn color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight="600">LOCATION</Typography>
                  <Typography variant="body1" fontWeight="500">
                    {event.location || 'TBD'}
                  </Typography>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <PeopleIcon color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight="600">GUESTS</Typography>
                  <Typography variant="body1" fontWeight="500">
                    {event.confirmedAttendees} Confirmed<br />
                    <Typography component="span" variant="caption" color="text.secondary">
                      (Target: {event.attendeeCount})
                    </Typography>
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>Event Management</Typography>

        <Grid container spacing={3}>
          {menuItems.map((item, index) => (
            <Grid item xs={12} sm={6} md={4} key={index} component={motion.div} variants={itemVariants}>
              <Box
                className="glass-card"
                sx={{
                  p: 3,
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderRadius: '24px',
                  height: '100%',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                    borderColor: item.color
                  }
                }}
                onClick={() => navigate(item.path)}
              >
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                    color: item.color,
                    background: `${item.color}20` // 20 is approx 12% opacity hex
                  }}
                >
                  {item.icon}
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>{item.label}</Typography>
                <Typography variant="body2" color="textSecondary">
                  {item.desc}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </motion.div>
    </Container>
  );
};

export default EventDetails;
