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
  IconButton,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  Divider,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  TableRestaurant as TableIcon,
  CheckBox as CheckBoxIcon,
  CheckBoxOutlineBlank as CheckBoxOutlineBlankIcon
} from '@mui/icons-material';
import { getSeatingChart, addTable, assignSeat, unassignSeat, deleteTable, assignSeats, unassignSeats } from '../services/eventService';
import { getGuests } from '../services/eventService';
import { toast } from 'react-toastify';

const SeatingChart = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [seatingChart, setSeatingChart] = useState(null);
  const [unassignedGuests, setUnassignedGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openTableDialog, setOpenTableDialog] = useState(false);
  const [openAssignDialog, setOpenAssignDialog] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableFormData, setTableFormData] = useState({
    tableName: '',
    capacity: '',
    shape: 'round'
  });
  const [selectedGuests, setSelectedGuests] = useState([]);
  const [guestsToRemove, setGuestsToRemove] = useState({}); // Map of tableId -> [guestIds]

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadData = async () => {
    try {
      const [chartResponse, guestResponse] = await Promise.all([
        getSeatingChart(id),
        getGuests(id)
      ]);
      setSeatingChart(chartResponse.data);
      
      // Calculate unassigned guests
      const assignedGuestIds = new Set();
      chartResponse.data.seatAssignments?.forEach(assignment => {
        if (assignment.guest) {
          assignedGuestIds.add(assignment.guest._id || assignment.guest);
        }
      });
      
      const unassigned = guestResponse.data.filter(guest => !assignedGuestIds.has(guest._id));
      setUnassignedGuests(unassigned);
    } catch (error) {
      toast.error('Failed to load seating chart');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenTableDialog = (table = null) => {
    if (table) {
      setSelectedTable(table._id);
      setTableFormData({
        tableName: table.tableName,
        capacity: table.capacity,
        shape: table.shape
      });
    } else {
      setSelectedTable(null);
      setTableFormData({
        tableName: '',
        capacity: '',
        shape: 'round'
      });
    }
    setOpenTableDialog(true);
  };

  const handleCloseTableDialog = () => {
    setOpenTableDialog(false);
    setSelectedTable(null);
  };

  const handleCreateTable = async () => {
    if (!tableFormData.tableName || !tableFormData.capacity) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await addTable(id, tableFormData);
      toast.success('Table created successfully');
      handleCloseTableDialog();
      loadData();
    } catch (error) {
      toast.error('Failed to create table');
    }
  };

  const handleOpenAssignDialog = (tableId) => {
    setSelectedTable(tableId);
    setSelectedGuests([]);
    setOpenAssignDialog(true);
  };

  const handleAssignSeat = async () => {
    if (selectedGuests.length === 0) return;

    try {
      await assignSeats(id, {
        guests: selectedGuests,
        tableId: selectedTable
      });
      toast.success(`${selectedGuests.length} guest(s) assigned to seat`);
      setOpenAssignDialog(false);
      setSelectedGuests([]);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign seats');
    }
  };

  const handleUnassignSeat = async (guestId) => {
    if (window.confirm('Remove this guest from the seat?')) {
      try {
        await unassignSeat(id, guestId);
        toast.success('Guest removed from seat');
        loadData();
      } catch (error) {
        toast.error('Failed to remove guest');
      }
    }
  };

  const handleToggleGuestRemoval = (tableId, guestId) => {
    setGuestsToRemove(prev => {
      const tableGuests = prev[tableId] || [];
      const newTableGuests = tableGuests.includes(guestId)
        ? tableGuests.filter(id => id !== guestId)
        : [...tableGuests, guestId];
      
      return {
        ...prev,
        [tableId]: newTableGuests
      };
    });
  };

  const handleRemoveSelectedGuests = async (tableId) => {
    const guests = guestsToRemove[tableId] || [];
    if (guests.length === 0) return;

    if (window.confirm(`Remove ${guests.length} guest(s) from this table?`)) {
      try {
        await unassignSeats(id, guests);
        toast.success('Guests removed from seats');
        setGuestsToRemove(prev => ({ ...prev, [tableId]: [] }));
        loadData();
      } catch (error) {
        toast.error('Failed to remove guests');
      }
    }
  };

  const handleTableChange = (e) => {
    setTableFormData({
      ...tableFormData,
      [e.target.name]: e.target.value
    });
  };

  const handleDeleteTable = async (tableId) => {
    if (!window.confirm('Are you sure you want to delete this table? All seat assignments for this table will be removed.')) return;
    
    try {
      await deleteTable(id, tableId);
      toast.success('Table deleted successfully');
      loadData();
    } catch (error) {
      toast.error('Failed to delete table');
    }
  };

  const getTableStats = () => {
    if (!seatingChart || !seatingChart.tables) return { total: 0, occupied: 0, available: 0 };
    
    let total = 0;
    let occupied = 0;
    
    seatingChart.tables.forEach(table => {
      total += table.capacity;
    });
    
    occupied = seatingChart.seatAssignments?.length || 0;
    
    return { total, occupied, available: total - occupied };
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  const stats = getTableStats();

  return (
    <Container maxWidth="lg" sx={{ mb: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(`/events/${id}`)} sx={{ mb: 2 }}>
          Back to Event
        </Button>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">Seating Chart</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenTableDialog()}>
            Add Table
          </Button>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Total Seats</Typography>
                <Typography variant="h4">{stats.total}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ bgcolor: 'success.light' }}>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Occupied</Typography>
                <Typography variant="h4">{stats.occupied}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Available</Typography>
                <Typography variant="h4">{stats.available}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Unassigned Guests */}
        {unassignedGuests.length > 0 && (
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              {unassignedGuests.length} Unassigned Guest(s)
            </Typography>
            <Typography variant="body2">
              {unassignedGuests.map(g => g.name).join(', ')}
            </Typography>
          </Alert>
        )}

        {/* Tables Grid */}
        <Grid container spacing={3}>
          {seatingChart?.tables?.length === 0 ? (
            <Grid item xs={12}>
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="textSecondary">No tables yet. Add a table to start arranging seats!</Typography>
              </Paper>
            </Grid>
          ) : (
            seatingChart?.tables?.map((table) => {
              // Get assignments for this table
              const tableAssignments = seatingChart.seatAssignments?.filter(
                assignment => assignment.tableId === table._id.toString()
              ) || [];
              const occupiedSeats = tableAssignments.length;
              const availableSeats = table.capacity - occupiedSeats;
              
              return (
                <Grid item xs={12} md={6} key={table._id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <TableIcon />
                          <Typography variant="h6">{table.tableName}</Typography>
                          <Chip label={table.shape} size="small" />
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" color="textSecondary">
                            {occupiedSeats}/{table.capacity} seats
                          </Typography>
                          <IconButton size="small" onClick={() => handleOpenTableDialog(table)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => handleDeleteTable(table._id)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>

                      {/* Guests at this table */}
                      {tableAssignments.length === 0 ? (
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 2, fontStyle: 'italic' }}>
                          No guests assigned to this table
                        </Typography>
                      ) : (
                        <>
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
                            {guestsToRemove[table._id]?.length > 0 && (
                              <Button 
                                size="small" 
                                color="error" 
                                onClick={() => handleRemoveSelectedGuests(table._id)}
                              >
                                Remove Selected ({guestsToRemove[table._id].length})
                              </Button>
                            )}
                          </Box>
                          <List dense>
                            {tableAssignments.map((assignment, index) => {
                              const isSelected = guestsToRemove[table._id]?.includes(assignment.guest._id);
                              return (
                                <React.Fragment key={assignment._id || index}>
                                  <ListItem
                                    secondaryAction={
                                      <IconButton
                                        edge="end"
                                        size="small"
                                        onClick={() => handleToggleGuestRemoval(table._id, assignment.guest._id)}
                                      >
                                        {isSelected ? <CheckBoxIcon color="primary" /> : <CheckBoxOutlineBlankIcon />}
                                      </IconButton>
                                    }
                                  >
                                    <ListItemText
                                      primary={
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                          <PersonIcon sx={{ fontSize: 16 }} />
                                          {assignment.guest?.name || 'Unknown Guest'}
                                        </Box>
                                      }
                                      secondary={assignment.seatNumber ? `Seat ${assignment.seatNumber}` : 'No seat number'}
                                    />
                                  </ListItem>
                                  {index < tableAssignments.length - 1 && <Divider />}
                                </React.Fragment>
                              );
                            })}
                          </List>
                        </>
                      )}

                      {availableSeats > 0 && (
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<AddIcon />}
                          onClick={() => handleOpenAssignDialog(table._id)}
                          sx={{ mt: 2 }}
                        >
                          Assign Guest ({availableSeats} seats available)
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              );
            })
          )}
        </Grid>

        {/* Add Table Dialog */}
        <Dialog open={openTableDialog} onClose={handleCloseTableDialog}>
          <DialogTitle>{selectedTable ? 'Edit Table' : 'Add Table'}</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <TextField
                fullWidth
                label="Table Name"
                name="tableName"
                value={tableFormData.tableName}
                onChange={handleTableChange}
                required
                margin="normal"
                placeholder="e.g., Table 1, Head Table"
              />
              <TextField
                fullWidth
                label="Capacity"
                name="capacity"
                type="number"
                value={tableFormData.capacity}
                onChange={handleTableChange}
                required
                margin="normal"
                inputProps={{ min: 1 }}
              />
              <FormControl fullWidth margin="normal">
                <InputLabel>Shape</InputLabel>
                <Select
                  name="shape"
                  value={tableFormData.shape}
                  onChange={handleTableChange}
                  label="Shape"
                >
                  <MenuItem value="round">Round</MenuItem>
                  <MenuItem value="rectangular">Rectangular</MenuItem>
                  <MenuItem value="square">Square</MenuItem>
                  <MenuItem value="oval">Oval</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseTableDialog}>Cancel</Button>
            <Button onClick={handleCreateTable} variant="contained" disabled={!tableFormData.tableName || !tableFormData.capacity}>
              {selectedTable ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Assign Guest Dialog */}
        <Dialog open={openAssignDialog} onClose={() => setOpenAssignDialog(false)}>
          <DialogTitle>Assign Guests to Table</DialogTitle>
          <DialogContent>
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Select Guests</InputLabel>
              <Select
                multiple
                value={selectedGuests}
                onChange={(e) => setSelectedGuests(e.target.value)}
                label="Select Guests"
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => {
                      const guest = unassignedGuests.find(g => g._id === value);
                      return <Chip key={value} label={guest?.name} size="small" />;
                    })}
                  </Box>
                )}
              >
                {unassignedGuests.map((guest) => (
                  <MenuItem key={guest._id} value={guest._id}>
                    {guest.name} {guest.rsvpStatus === 'attending' && '✓'}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {unassignedGuests.length === 0 && (
              <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
                All guests have been assigned to seats.
              </Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenAssignDialog(false)}>Cancel</Button>
            <Button onClick={handleAssignSeat} variant="contained" disabled={selectedGuests.length === 0}>
              Assign ({selectedGuests.length})
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
  );
};

export default SeatingChart;
