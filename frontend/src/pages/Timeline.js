import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
  CircularProgress
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  CalendarToday as CalendarIcon,
  ViewList as ViewListIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';
import { format } from 'date-fns';
import { getTimeline, createMilestone, updateMilestone, deleteMilestone } from '../services/eventService';
import { toast } from 'react-toastify';

const Timeline = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [view, setView] = useState('list');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium',
    status: 'pending',
    reminderDate: ''
  });

  useEffect(() => {
    loadMilestones();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadMilestones = async () => {
    try {
      const response = await getTimeline(id);
      setMilestones(response.data);
    } catch (error) {
      toast.error('Failed to load milestones');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (milestone = null) => {
    if (milestone) {
      setEditingMilestone(milestone._id);
      setFormData({
        title: milestone.title,
        description: milestone.description || '',
        dueDate: format(new Date(milestone.dueDate), 'yyyy-MM-dd'),
        priority: milestone.priority,
        status: milestone.status,
        reminderDate: milestone.reminderDate ? format(new Date(milestone.reminderDate), 'yyyy-MM-dd') : ''
      });
    } else {
      setEditingMilestone(null);
      setFormData({
        title: '',
        description: '',
        dueDate: '',
        priority: 'medium',
        status: 'pending',
        reminderDate: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingMilestone(null);
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.dueDate) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      if (editingMilestone) {
        await updateMilestone(editingMilestone, formData);
        toast.success('Milestone updated successfully');
      } else {
        await createMilestone({ ...formData, event: id });
        toast.success('Milestone created successfully');
      }
      handleCloseDialog();
      loadMilestones();
    } catch (error) {
      toast.error('Failed to save milestone');
    }
  };

  const handleDelete = async (milestoneId) => {
    if (window.confirm('Are you sure you want to delete this milestone?')) {
      try {
        await deleteMilestone(milestoneId);
        toast.success('Milestone deleted');
        loadMilestones();
      } catch (error) {
        toast.error('Failed to delete milestone');
      }
    }
  };

  const handleStatusChange = async (milestoneId, newStatus) => {
    try {
      await updateMilestone(milestoneId, { status: newStatus });
      toast.success('Status updated');
      loadMilestones();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'info',
      medium: 'default',
      high: 'warning',
      critical: 'error'
    };
    return colors[priority] || 'default';
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'default',
      'in-progress': 'info',
      completed: 'success',
      overdue: 'error'
    };
    return colors[status] || 'default';
  };

  const getStatusIcon = (status) => {
    if (status === 'completed') return <CheckCircleIcon />;
    if (status === 'overdue') return <WarningIcon />;
    return null;
  };

  const getFilteredMilestones = () => {
    return milestones.filter(m => {
      if (filterStatus !== 'all' && m.status !== filterStatus) return false;
      if (filterPriority !== 'all' && m.priority !== filterPriority) return false;
      return true;
    });
  };

  const getStats = () => {
    return {
      total: milestones.length,
      completed: milestones.filter(m => m.status === 'completed').length,
      pending: milestones.filter(m => m.status === 'pending').length,
      overdue: milestones.filter(m => m.status === 'overdue').length
    };
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  const stats = getStats();
  const filteredMilestones = getFilteredMilestones();

  return (
    <Container maxWidth="lg" sx={{ mb: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(`/events/${id}`)} sx={{ mb: 2 }}>
          Back to Event
        </Button>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">Timeline & Milestones</Typography>
          <Box>
            <ToggleButtonGroup value={view} exclusive onChange={(e, v) => v && setView(v)} sx={{ mr: 2 }}>
              <ToggleButton value="list">
                <ViewListIcon />
              </ToggleButton>
              <ToggleButton value="timeline">
                <TimelineIcon />
              </ToggleButton>
            </ToggleButtonGroup>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
              Add Milestone
            </Button>
          </Box>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Total</Typography>
                <Typography variant="h4">{stats.total}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card sx={{ bgcolor: 'success.light' }}>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Completed</Typography>
                <Typography variant="h4">{stats.completed}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Pending</Typography>
                <Typography variant="h4">{stats.pending}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card sx={{ bgcolor: 'error.light' }}>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Overdue</Typography>
                <Typography variant="h4">{stats.overdue}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filters */}
        <Paper sx={{ p: 2, mb: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Filter by Status</InputLabel>
                <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} label="Filter by Status">
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="in-progress">In Progress</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="overdue">Overdue</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Filter by Priority</InputLabel>
                <Select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} label="Filter by Priority">
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="critical">Critical</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Milestone List */}
        {filteredMilestones.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="textSecondary">No milestones found. Add one to get started!</Typography>
          </Paper>
        ) : view === 'list' ? (
          <Paper>
            <List>
              {filteredMilestones.map((milestone, index) => (
                <React.Fragment key={milestone._id}>
                  <ListItem>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getStatusIcon(milestone.status)}
                          <Typography variant="h6">{milestone.title}</Typography>
                          <Chip label={milestone.priority} color={getPriorityColor(milestone.priority)} size="small" />
                          <Chip label={milestone.status} color={getStatusColor(milestone.status)} size="small" />
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography variant="body2" color="textSecondary">
                            {milestone.description}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            <CalendarIcon sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.5 }} />
                            Due: {format(new Date(milestone.dueDate), 'MMM dd, yyyy')}
                          </Typography>
                        </>
                      }
                    />
                    <ListItemSecondaryAction>
                      <FormControl size="small" sx={{ minWidth: 120, mr: 1 }}>
                        <Select
                          value={milestone.status}
                          onChange={(e) => handleStatusChange(milestone._id, e.target.value)}
                        >
                          <MenuItem value="pending">Pending</MenuItem>
                          <MenuItem value="in-progress">In Progress</MenuItem>
                          <MenuItem value="completed">Completed</MenuItem>
                        </Select>
                      </FormControl>
                      <IconButton onClick={() => handleOpenDialog(milestone)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(milestone._id)} color="error">
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < filteredMilestones.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        ) : (
          <Paper sx={{ p: 3 }}>
            {filteredMilestones.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).map((milestone, index) => (
              <Box key={milestone._id} sx={{ mb: 3, position: 'relative', pl: 4 }}>
                <Box
                  sx={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    bgcolor: getStatusColor(milestone.status) + '.main',
                    border: '3px solid white',
                    boxShadow: 1
                  }}
                />
                {index < filteredMilestones.length - 1 && (
                  <Box
                    sx={{
                      position: 'absolute',
                      left: 5,
                      top: 12,
                      width: 2,
                      height: 'calc(100% + 12px)',
                      bgcolor: 'divider'
                    }}
                  />
                )}
                <Card variant="outlined">
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="h6">{milestone.title}</Typography>
                      <Box>
                        <Chip label={milestone.priority} color={getPriorityColor(milestone.priority)} size="small" sx={{ mr: 1 }} />
                        <Chip label={milestone.status} color={getStatusColor(milestone.status)} size="small" />
                      </Box>
                    </Box>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                      {milestone.description}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      <CalendarIcon sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.5 }} />
                      {format(new Date(milestone.dueDate), 'MMM dd, yyyy')}
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
            ))}
          </Paper>
        )}

        {/* Add/Edit Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>{editingMilestone ? 'Edit Milestone' : 'Add Milestone'}</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <TextField
                fullWidth
                label="Title"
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
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Due Date"
                    name="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={handleChange}
                    required
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Reminder Date"
                    name="reminderDate"
                    type="date"
                    value={formData.reminderDate}
                    onChange={handleChange}
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Priority</InputLabel>
                    <Select name="priority" value={formData.priority} onChange={handleChange} label="Priority">
                      <MenuItem value="low">Low</MenuItem>
                      <MenuItem value="medium">Medium</MenuItem>
                      <MenuItem value="high">High</MenuItem>
                      <MenuItem value="critical">Critical</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Status</InputLabel>
                    <Select name="status" value={formData.status} onChange={handleChange} label="Status">
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="in-progress">In Progress</MenuItem>
                      <MenuItem value="completed">Completed</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained" disabled={!formData.title || !formData.dueDate}>
              {editingMilestone ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
  );
};

export default Timeline;
