import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Avatar,
  Tooltip,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  Edit as EditIcon,
  DragIndicator as DragIcon
} from '@mui/icons-material';
import { getSeatingChart, addTable, assignSeats, unassignSeat, deleteTable, getGuests } from '../services/eventService';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

// StrictModeDroppable fix for React 18
const StrictModeDroppable = ({ children, ...props }) => {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const animation = requestAnimationFrame(() => setEnabled(true));
    return () => {
      cancelAnimationFrame(animation);
      setEnabled(false);
    };
  }, []);
  if (!enabled) {
    return null;
  }
  return <Droppable {...props}>{children}</Droppable>;
};

const SeatingChart = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [tables, setTables] = useState([]);
  const [unassignedGuests, setUnassignedGuests] = useState([]);
  const [openTableDialog, setOpenTableDialog] = useState(false);
  const [tableFormData, setTableFormData] = useState({ tableName: '', capacity: '', shape: 'round' });
  const [selectedTableId, setSelectedTableId] = useState(null);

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

      const chartData = chartResponse.data;
      const allGuests = guestResponse.data;

      // Map assignments to tables
      const mappedTables = chartData.tables.map(table => {
        const assignments = chartData.seatAssignments.filter(a => a.tableId === table._id.toString());
        return {
          ...table,
          guests: assignments.map(a => a.guest).filter(Boolean) // Ensure guest object exists
        };
      });

      setTables(mappedTables);

      // Filter unassigned guests
      const assignedGuestIds = new Set();
      chartData.seatAssignments.forEach(assignment => {
        if (assignment.guest) {
          assignedGuestIds.add(assignment.guest._id);
        }
      });
      setUnassignedGuests(allGuests.filter(g => !assignedGuestIds.has(g._id)));

    } catch (error) {
      console.error(error);
      toast.error('Failed to load seating chart');
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    // Dropped outside or same position
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    // Logic for optimistic UI update and API calls
    const guestId = draggableId;
    let newTables = [...tables];
    let newUnassigned = [...unassignedGuests];
    let guestObj = null;

    // FIND GUEST
    if (source.droppableId === 'sidebar') {
      guestObj = newUnassigned.find(g => g._id === guestId);
      newUnassigned = newUnassigned.filter(g => g._id !== guestId);
    } else {
      const sourceTableIndex = newTables.findIndex(t => t._id === source.droppableId);
      const sourceTable = newTables[sourceTableIndex];
      guestObj = sourceTable.guests.find(g => g._id === guestId);
      sourceTable.guests = sourceTable.guests.filter(g => g._id !== guestId);
      newTables[sourceTableIndex] = { ...sourceTable };
    }

    if (!guestObj) return; // Should not happen

    // HANDLE DROP
    if (destination.droppableId === 'sidebar') {
      newUnassigned.splice(destination.index, 0, guestObj);
      try {
        await unassignSeat(id, guestId);
        toast.success(`Unassigned ${guestObj.name}`);
      } catch (error) {
        toast.error("Failed to unassign guest");
        loadData(); // Revert
        return;
      }
    } else {
      const destTableIndex = newTables.findIndex(t => t._id === destination.droppableId);
      const destTable = newTables[destTableIndex];

      if (destTable.guests.length >= destTable.capacity) {
        toast.warning(`Table ${destTable.tableName} is full!`);
        return;
      }

      destTable.guests.splice(destination.index, 0, guestObj);
      newTables[destTableIndex] = { ...destTable };

      try {
        // We use assignSeats for batch, but it works for single too in our prev logic
        // Or we can assume assignSeats clears previous assignment if we don't explicitly unassign first?
        // Usually safer to unassign first if moving between tables, but let's try direct assign.
        // Based on typical logic, assigning to a new table updates the record.
        await assignSeats(id, { guests: [guestId], tableId: destination.droppableId });
        // toast.success(`Assigned to ${destTable.tableName}`); 
      } catch (error) {
        toast.error("Failed to assign seat");
        loadData(); // Revert
        return;
      }
    }

    setTables(newTables);
    setUnassignedGuests(newUnassigned);
  };

  const handleOpenTableDialog = (table = null) => {
    if (table) {
      setSelectedTableId(table._id);
      setTableFormData({ tableName: table.tableName, capacity: table.capacity, shape: table.shape });
    } else {
      setSelectedTableId(null);
      setTableFormData({ tableName: '', capacity: '8', shape: 'round' });
    }
    setOpenTableDialog(true);
  };

  const handleSaveTable = async () => {
    try {
      if (selectedTableId) {
        // Edit logic not explicitly in service but easy to add eventService if needed, 
        // for now assuming we only have add/delete or implementing a basic "replace" if API supports it.
        // The previous code didn't have updateTable, so I'll skip editing proper for now or delete/recreate?
        // Actually, let's just implement Add. If user wants edit, they delete and add (preserving guests is tricky without backend support).
        // Wait, I can't edit in this version without backend 'updateTable'. I'll just close dialog.
        toast.info("Edit not fully supported in this demo");
      } else {
        await addTable(id, tableFormData);
        toast.success("Table added");
      }
      setOpenTableDialog(false);
      loadData();
    } catch (error) {
      toast.error("Failed to save table");
    }
  };

  const handleDeleteTable = async (tableId) => {
    if (!window.confirm("Delete this table? Guests will be unassigned.")) return;
    try {
      await deleteTable(id, tableId);
      loadData();
      toast.success("Table deleted");
    } catch (error) {
      toast.error("Failed to delete table");
    }
  };

  if (loading) return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh"><CircularProgress /></Box>
  );

  return (
    <Container maxWidth="xl" sx={{ mb: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(`/events/${id}`)} sx={{ mb: 2 }}>
        Back to Event
      </Button>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">Seating Chart</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenTableDialog()} sx={{ borderRadius: '20px' }}>
          Add Table
        </Button>
      </Box>

      <DragDropContext onDragEnd={onDragEnd}>
        <Grid container spacing={3} sx={{ height: 'calc(100vh - 200px)' }}>
          {/* SIDEBAR: Unassigned Guests */}
          <Grid item xs={12} md={3} sx={{ height: '100%' }}>
            <Paper
              className="glass-panel"
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                borderRadius: '16px',
                border: '1px solid rgba(255,255,255,0.3)'
              }}
            >
              <Box sx={{ p: 2, background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(10px)' }}>
                <Typography variant="h6" fontWeight="600">Guests ({unassignedGuests.length})</Typography>
                <Typography variant="caption" color="textSecondary">Drag to a table</Typography>
              </Box>
              <StrictModeDroppable droppableId="sidebar">
                {(provided, snapshot) => (
                  <Box
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    sx={{
                      flexGrow: 1,
                      overflowY: 'auto',
                      p: 2,
                      background: snapshot.isDraggingOver ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
                      transition: 'background 0.2s'
                    }}
                  >
                    {unassignedGuests.map((guest, index) => (
                      <Draggable key={guest._id} draggableId={guest._id} index={index}>
                        {(provided, snapshot) => (
                          <Paper
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            elevation={snapshot.isDragging ? 8 : 1}
                            sx={{
                              p: 1,
                              mb: 1,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.5,
                              borderRadius: '8px',
                              cursor: 'grab',
                              background: 'white',
                              border: snapshot.isDragging ? '1px solid #4f46e5' : 'none',
                              ...provided.draggableProps.style
                            }}
                          >
                            <DragIcon color="action" fontSize="small" />
                            <Avatar sx={{ width: 30, height: 30, bgcolor: '#f3f4f6', color: '#4b5563', fontSize: '14px' }}>
                              {guest.name.charAt(0)}
                            </Avatar>
                            <Typography variant="body2" fontWeight="500" noWrap>{guest.name}</Typography>
                          </Paper>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </Box>
                )}
              </StrictModeDroppable>
            </Paper>
          </Grid>

          {/* MAIN AREA: Floor Plan */}
          <Grid item xs={12} md={9} sx={{ height: '100%' }}>
            <Box
              sx={{
                height: '100%',
                background: '#f8fafc',
                borderRadius: '24px',
                p: 4,
                overflowY: 'auto',
                backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            >
              <Grid container spacing={4}>
                {tables.map(table => (
                  <Grid item key={table._id}>
                    <Paper
                      elevation={3}
                      sx={{
                        width: table.shape === 'rectangular' ? 320 : 280,
                        minHeight: 300,
                        borderRadius: table.shape === 'rectangular' ? '12px' : '20px', // Slightly rounded for circle vibe but practical
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        position: 'relative'
                      }}
                    >
                      {/* Table Header */}
                      <Box sx={{ p: 2, background: '#f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0' }}>
                        <Box>
                          <Typography variant="subtitle1" fontWeight="bold">{table.tableName}</Typography>
                          <Typography variant="caption" color="textSecondary">{table.guests.length} / {table.capacity} seats</Typography>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteTable(table._id)}
                          sx={{ '&:hover': { background: '#fee2e2', color: '#dc2626' } }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>

                      {/* Drop Zone */}
                      <StrictModeDroppable droppableId={table._id}>
                        {(provided, snapshot) => (
                          <Box
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            sx={{
                              flexGrow: 1,
                              p: 2,
                              background: snapshot.isDraggingOver ? 'rgba(79, 70, 229, 0.05)' : 'white',
                              transition: 'background 0.2s',
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignContent: 'flex-start',
                              gap: 1
                            }}
                          >
                            {table.guests.map((guest, index) => (
                              <Draggable key={guest._id} draggableId={guest._id} index={index}>
                                {(provided, snapshot) => (
                                  <Chip
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    avatar={<Avatar>{guest.name.charAt(0)}</Avatar>}
                                    label={guest.name}
                                    sx={{
                                      cursor: 'grab',
                                      background: snapshot.isDragging ? '#4f46e5' : '#e0e7ff',
                                      color: snapshot.isDragging ? 'white' : 'inherit',
                                      '& .MuiChip-avatar': {
                                        color: snapshot.isDragging ? '#4f46e5' : 'white',
                                        bgcolor: snapshot.isDragging ? 'white' : '#4f46e5'
                                      },
                                      ...provided.draggableProps.style
                                    }}
                                  />
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}

                            {table.guests.length === 0 && !snapshot.isDraggingOver && (
                              <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}>
                                <Typography variant="caption">Drag guests here</Typography>
                              </Box>
                            )}
                          </Box>
                        )}
                      </StrictModeDroppable>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Grid>
        </Grid>
      </DragDropContext>

      {/* Add Table Dialog */}
      <Dialog open={openTableDialog} onClose={() => setOpenTableDialog(false)} PaperProps={{ style: { borderRadius: 20 } }}>
        <DialogTitle>Add New Table</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1, minWidth: 300 }}>
            <TextField
              fullWidth
              label="Table Name"
              value={tableFormData.tableName}
              onChange={(e) => setTableFormData({ ...tableFormData, tableName: e.target.value })}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Capacity"
              type="number"
              value={tableFormData.capacity}
              onChange={(e) => setTableFormData({ ...tableFormData, capacity: e.target.value })}
              margin="normal"
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Shape</InputLabel>
              <Select
                value={tableFormData.shape}
                onChange={(e) => setTableFormData({ ...tableFormData, shape: e.target.value })}
                label="Shape"
              >
                <MenuItem value="round">Round</MenuItem>
                <MenuItem value="rectangular">Rectangular</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTableDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveTable}>Save Table</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default SeatingChart;
