import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Menu,
  Fab,
  CircularProgress,
  Select,
  FormControl
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  FilterList as FilterIcon,
  Upload as UploadIcon,
  GetApp as DownloadIcon
} from '@mui/icons-material';
import { getGuests, addGuest, updateGuest, deleteGuest } from '../services/eventService';
import { toast } from 'react-toastify';

const GuestList = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [guests, setGuests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openImportDialog, setOpenImportDialog] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [filterAnchor, setFilterAnchor] = useState(null);
  const [currentFilter, setCurrentFilter] = useState('all');
  const [importFile, setImportFile] = useState(null);
  const [importPreview, setImportPreview] = useState([]);
  const [importing, setImporting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    rsvpStatus: 'pending',
    category: '',
    dietaryRestrictions: '',
    plusOne: false,
    notes: ''
  });

  useEffect(() => {
    loadGuests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, currentFilter]);

  const loadGuests = async () => {
    try {
      const params = currentFilter !== 'all' ? { rsvpStatus: currentFilter } : {};
      const response = await getGuests(id, params);
      setGuests(response.data);
      setStats(response.stats);
    } catch (error) {
      toast.error('Failed to load guests');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (guest = null) => {
    if (guest) {
      setEditingGuest(guest);
      setFormData({
        name: guest.name,
        email: guest.email || '',
        phone: guest.phone || '',
        rsvpStatus: guest.rsvpStatus,
        category: guest.category || '',
        dietaryRestrictions: guest.dietaryRestrictions || '',
        plusOne: guest.plusOne,
        notes: guest.notes || ''
      });
    } else {
      setEditingGuest(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        rsvpStatus: 'pending',
        category: '',
        dietaryRestrictions: '',
        plusOne: false,
        notes: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingGuest(null);
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const handleSubmit = async () => {
    try {
      if (editingGuest) {
        await updateGuest(editingGuest._id, formData);
        toast.success('Guest updated successfully');
      } else {
        await addGuest({ ...formData, event: id });
        toast.success('Guest added successfully');
      }
      handleCloseDialog();
      loadGuests();
    } catch (error) {
      toast.error(editingGuest ? 'Failed to update guest' : 'Failed to add guest');
    }
  };

  const handleDelete = async (guestId) => {
    if (window.confirm('Are you sure you want to delete this guest?')) {
      try {
        await deleteGuest(guestId);
        toast.success('Guest deleted successfully');
        loadGuests();
      } catch (error) {
        toast.error('Failed to delete guest');
      }
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please select a CSV file');
      return;
    }

    setImportFile(file);
    parseCSV(file);
  };

  const parseCSV = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        toast.error('CSV file must have headers and at least one data row');
        return;
      }

      // Parse headers
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      
      // Parse data rows
      const preview = [];
      for (let i = 1; i < Math.min(lines.length, 6); i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const guest = {};
        
        headers.forEach((header, index) => {
          if (header === 'name') guest.name = values[index];
          if (header === 'email') guest.email = values[index];
          if (header === 'phone') guest.phone = values[index];
          if (header === 'category') guest.category = values[index] || 'guest';
          if (header === 'dietary restrictions' || header === 'dietary') guest.dietaryRestrictions = values[index];
          if (header === 'notes') guest.notes = values[index];
        });
        
        if (guest.name) preview.push(guest);
      }
      
      setImportPreview(preview);
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!importFile) return;
    
    setImporting(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        
        let successCount = 0;
        let errorCount = 0;

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim());
          const guest = { event: id, rsvpStatus: 'pending', plusOne: false };
          
          headers.forEach((header, index) => {
            if (header === 'name') guest.name = values[index];
            if (header === 'email') guest.email = values[index];
            if (header === 'phone') guest.phone = values[index];
            if (header === 'category') guest.category = values[index] || 'guest';
            if (header === 'dietary restrictions' || header === 'dietary') guest.dietaryRestrictions = values[index];
            if (header === 'notes') guest.notes = values[index];
          });
          
          if (guest.name) {
            try {
              await addGuest(guest);
              successCount++;
            } catch (error) {
              errorCount++;
            }
          }
        }
        
        toast.success(`Imported ${successCount} guests successfully${errorCount > 0 ? `, ${errorCount} failed` : ''}`);
        setOpenImportDialog(false);
        setImportFile(null);
        setImportPreview([]);
        loadGuests();
      } catch (error) {
        toast.error('Failed to import guests');
      } finally {
        setImporting(false);
      }
    };
    reader.readAsText(importFile);
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'RSVP Status', 'Category', 'Dietary Restrictions', 'Plus One', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...guests.map(guest => [
        guest.name,
        guest.email || '',
        guest.phone || '',
        guest.rsvpStatus,
        guest.category || 'guest',
        guest.dietaryRestrictions || '',
        guest.plusOne ? 'Yes' : 'No',
        guest.notes || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `guests-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Guest list exported successfully');
  };

  const downloadTemplate = () => {
    const headers = ['name', 'email', 'phone', 'category', 'dietary restrictions', 'notes'];
    const example = ['John Doe', 'john@example.com', '555-1234', 'guest', 'Vegetarian', 'VIP guest'];
    const csvContent = [headers.join(','), example.join(',')].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'guest-import-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Template downloaded');
  };

  const handleFilterClick = (event) => {
    setFilterAnchor(event.currentTarget);
  };

  const handleFilterClose = () => {
    setFilterAnchor(null);
  };

  const handleFilterSelect = (filter) => {
    setCurrentFilter(filter);
    handleFilterClose();
  };

  const handleRSVPChange = async (guestId, newStatus) => {
    try {
      await updateGuest(guestId, { rsvpStatus: newStatus });
      toast.success('RSVP status updated');
      loadGuests();
    } catch (error) {
      toast.error('Failed to update RSVP status');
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
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(`/events/${id}`)} sx={{ mb: 2 }}>
          Back to Event
        </Button>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            Guest List & RSVP Management
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<UploadIcon />}
              onClick={() => setOpenImportDialog(true)}
            >
              Import
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={handleExportCSV}
              disabled={guests.length === 0}
            >
              Export
            </Button>
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
              onClick={handleFilterClick}
            >
              Filter
            </Button>
          </Box>
        </Box>

        {/* Stats Cards */}
        {stats && (
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>Total</Typography>
                  <Typography variant="h4">{stats.total}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card sx={{ bgcolor: 'success.light' }}>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>Attending</Typography>
                  <Typography variant="h4">{stats.attending}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card sx={{ bgcolor: 'error.light' }}>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>Not Attending</Typography>
                  <Typography variant="h4">{stats.notAttending}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card sx={{ bgcolor: 'warning.light' }}>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>Pending</Typography>
                  <Typography variant="h4">{stats.pending}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card sx={{ bgcolor: 'info.light' }}>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>Maybe</Typography>
                  <Typography variant="h4">{stats.maybe}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Guest Table */}
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>RSVP Status</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Plus One</TableCell>
                <TableCell>Dietary</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {guests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography color="textSecondary">No guests added yet</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                guests.map((guest) => (
                  <TableRow key={guest._id}>
                    <TableCell>{guest.name}</TableCell>
                    <TableCell>
                      {guest.email && (
                        <Typography variant="body2">{guest.email}</Typography>
                      )}
                      {guest.phone && (
                        <Typography variant="body2" color="textSecondary">{guest.phone}</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <FormControl size="small" fullWidth>
                        <Select
                          value={guest.rsvpStatus}
                          onChange={(e) => handleRSVPChange(guest._id, e.target.value)}
                          sx={{
                            '& .MuiSelect-select': {
                              py: 0.5,
                              backgroundColor: 
                                guest.rsvpStatus === 'attending' ? 'success.light' :
                                guest.rsvpStatus === 'not-attending' ? 'error.light' :
                                guest.rsvpStatus === 'maybe' ? 'info.light' :
                                'warning.light'
                            }
                          }}
                        >
                          <MenuItem value="pending">Pending</MenuItem>
                          <MenuItem value="attending">Attending</MenuItem>
                          <MenuItem value="not-attending">Not Attending</MenuItem>
                          <MenuItem value="maybe">Maybe</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>
                    <TableCell>{guest.category || '-'}</TableCell>
                    <TableCell>{guest.plusOne ? 'Yes' : 'No'}</TableCell>
                    <TableCell>{guest.dietaryRestrictions || '-'}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => handleOpenDialog(guest)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDelete(guest._id)} color="error">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Fab
          color="primary"
          aria-label="add"
          sx={{ position: 'fixed', bottom: 24, right: 24 }}
          onClick={() => handleOpenDialog()}
        >
          <AddIcon />
        </Fab>

        {/* Add/Edit Guest Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>{editingGuest ? 'Edit Guest' : 'Add Guest'}</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <TextField
                fullWidth
                label="Guest Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                margin="normal"
              />
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                margin="normal"
              />
              <TextField
                fullWidth
                select
                label="RSVP Status"
                name="rsvpStatus"
                value={formData.rsvpStatus}
                onChange={handleChange}
                margin="normal"
              >
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="attending">Attending</MenuItem>
                <MenuItem value="not-attending">Not Attending</MenuItem>
                <MenuItem value="maybe">Maybe</MenuItem>
              </TextField>
              <TextField
                fullWidth
                label="Category (e.g., Family, Friends, Colleagues)"
                name="category"
                value={formData.category}
                onChange={handleChange}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Dietary Restrictions"
                name="dietaryRestrictions"
                value={formData.dietaryRestrictions}
                onChange={handleChange}
                margin="normal"
              />
              <Box sx={{ mt: 2 }}>
                <label>
                  <input
                    type="checkbox"
                    name="plusOne"
                    checked={formData.plusOne}
                    onChange={handleChange}
                  />
                  {' '}Plus One
                </label>
              </Box>
              <TextField
                fullWidth
                label="Notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                multiline
                rows={2}
                margin="normal"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained" disabled={!formData.name}>
              {editingGuest ? 'Update' : 'Add'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Filter Menu */}
        <Menu
          anchorEl={filterAnchor}
          open={Boolean(filterAnchor)}
          onClose={handleFilterClose}
        >
          <MenuItem onClick={() => handleFilterSelect('all')}>All Guests</MenuItem>
          <MenuItem onClick={() => handleFilterSelect('pending')}>Pending</MenuItem>
          <MenuItem onClick={() => handleFilterSelect('attending')}>Attending</MenuItem>
          <MenuItem onClick={() => handleFilterSelect('not-attending')}>Not Attending</MenuItem>
          <MenuItem onClick={() => handleFilterSelect('maybe')}>Maybe</MenuItem>
        </Menu>

        {/* Import Dialog */}
        <Dialog open={openImportDialog} onClose={() => setOpenImportDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>Import Guests from CSV</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <Typography variant="body2" color="textSecondary" paragraph>
                Upload a CSV file with guest information. The file should have the following columns:
                <strong> name, email, phone, category, dietary restrictions, notes</strong>
              </Typography>
              
              <Button
                variant="outlined"
                size="small"
                onClick={downloadTemplate}
                sx={{ mb: 2 }}
              >
                Download Template
              </Button>

              <Box sx={{ my: 2 }}>
                <input
                  accept=".csv"
                  style={{ display: 'none' }}
                  id="csv-file-input"
                  type="file"
                  onChange={handleFileSelect}
                />
                <label htmlFor="csv-file-input">
                  <Button variant="contained" component="span" startIcon={<UploadIcon />}>
                    Select CSV File
                  </Button>
                </label>
                {importFile && (
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Selected: {importFile.name}
                  </Typography>
                )}
              </Box>

              {importPreview.length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Preview (first 5 rows):
                  </Typography>
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Email</TableCell>
                          <TableCell>Phone</TableCell>
                          <TableCell>Category</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {importPreview.map((guest, index) => (
                          <TableRow key={index}>
                            <TableCell>{guest.name}</TableCell>
                            <TableCell>{guest.email || '-'}</TableCell>
                            <TableCell>{guest.phone || '-'}</TableCell>
                            <TableCell>{guest.category || 'guest'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => {
              setOpenImportDialog(false);
              setImportFile(null);
              setImportPreview([]);
            }}>
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              variant="contained"
              disabled={!importFile || importing}
              startIcon={importing ? <CircularProgress size={16} /> : <UploadIcon />}
            >
              {importing ? 'Importing...' : 'Import'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
  );
};

export default GuestList;
