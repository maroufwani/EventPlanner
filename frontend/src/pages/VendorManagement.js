import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Fab,
  CircularProgress,
  Divider,
  Paper
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Chat as ChatIcon,
  AttachMoney as AttachMoneyIcon
} from '@mui/icons-material';
import { 
  getVendors, 
  addVendor, 
  updateVendor, 
  deleteVendor,
  getBudget,
  addBudgetItem,
  addBudgetCategory
} from '../services/eventService';
import { toast } from 'react-toastify';

const VendorManagement = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openChatDialog, setOpenChatDialog] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [chatMessage, setChatMessage] = useState('');
  
  // Budget Integration State
  const [budget, setBudget] = useState(null);
  const [openBudgetDialog, setOpenBudgetDialog] = useState(false);
  const [selectedBudgetCategory, setSelectedBudgetCategory] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [vendorToBudget, setVendorToBudget] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    serviceType: 'other',
    contactName: '',
    email: '',
    phone: '',
    contractDetails: '',
    cost: '',
    depositPaid: '',
    paymentStatus: 'pending',
    notes: '',
    status: 'pending'
  });

  useEffect(() => {
    loadVendors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadVendors = async () => {
    try {
      const [vendorsResponse, budgetResponse] = await Promise.all([
        getVendors(id),
        getBudget(id).catch(() => ({ data: null })) // Handle case where budget doesn't exist yet
      ]);
      setVendors(vendorsResponse.data);
      if (budgetResponse && budgetResponse.data) {
        setBudget(budgetResponse.data);
      }
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const totalCost = vendors.reduce((acc, curr) => acc + (Number(curr.cost) || 0), 0);
  const totalPaid = vendors.reduce((acc, curr) => acc + (Number(curr.depositPaid) || 0), 0);

  const handleOpenDialog = (vendor = null) => {
    if (vendor) {
      setEditingVendor(vendor);
      setFormData({
        name: vendor.name,
        serviceType: vendor.serviceType,
        contactName: vendor.contactName || '',
        email: vendor.email || '',
        phone: vendor.phone || '',
        contractDetails: vendor.contractDetails || '',
        cost: vendor.cost || '',
        depositPaid: vendor.depositPaid || '',
        paymentStatus: vendor.paymentStatus,
        notes: vendor.notes || '',
        status: vendor.status
      });
    } else {
      setEditingVendor(null);
      setFormData({
        name: '',
        serviceType: 'other',
        contactName: '',
        email: '',
        phone: '',
        contractDetails: '',
        cost: '',
        depositPaid: '',
        paymentStatus: 'pending',
        notes: '',
        status: 'pending'
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingVendor(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    try {
      if (editingVendor) {
        await updateVendor(editingVendor._id, formData);
        toast.success('Vendor updated successfully');
      } else {
        await addVendor({ ...formData, event: id });
        toast.success('Vendor added successfully');
      }
      handleCloseDialog();
      loadVendors();
    } catch (error) {
      toast.error(editingVendor ? 'Failed to update vendor' : 'Failed to add vendor');
    }
  };

  const handleDelete = async (vendorId) => {
    if (window.confirm('Are you sure you want to delete this vendor?')) {
      try {
        await deleteVendor(vendorId);
        toast.success('Vendor deleted successfully');
        loadVendors();
      } catch (error) {
        toast.error('Failed to delete vendor');
      }
    }
  };

  const handleOpenChat = (vendor) => {
    setSelectedVendor(vendor);
    setOpenChatDialog(true);
  };

  const handleCloseChat = () => {
    setOpenChatDialog(false);
    setSelectedVendor(null);
    setChatMessage('');
  };

  const handleSendMessage = () => {
    toast.info('Chat feature: Message sent to ' + selectedVendor.name);
    setChatMessage('');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'warning',
      confirmed: 'success',
      completed: 'default',
      cancelled: 'error'
    };
    return colors[status] || 'default';
  };

  const getPaymentColor = (status) => {
    const colors = {
      pending: 'warning',
      partial: 'info',
      paid: 'success',
      overdue: 'error'
    };
    return colors[status] || 'default';
  };

  const handleOpenBudgetDialog = (vendor) => {
    setVendorToBudget(vendor);
    setOpenBudgetDialog(true);
    // Try to auto-select category based on service type
    if (budget && budget.categories) {
      const matchingCategory = budget.categories.find(c => 
        c.name.toLowerCase().includes(vendor.serviceType.toLowerCase()) ||
        vendor.serviceType.toLowerCase().includes(c.name.toLowerCase())
      );
      if (matchingCategory) {
        setSelectedBudgetCategory(matchingCategory._id);
      } else {
        setSelectedBudgetCategory('');
      }
    }
  };

  const handleAddToBudget = async () => {
    if (!vendorToBudget) return;

    try {
      let categoryId = selectedBudgetCategory;

      // Create new category if needed
      if (categoryId === 'new') {
        if (!newCategoryName) {
          toast.error('Please enter a category name');
          return;
        }
        const newCategory = await addBudgetCategory(id, { name: newCategoryName });
        // The response from addBudgetCategory might return the updated budget
        // We need to find the newly added category. 
        // Assuming the backend returns the updated budget object.
        const updatedBudget = newCategory.data; 
        // The new category should be the last one, or we find it by name
        const createdCat = updatedBudget.categories.find(c => c.name === newCategoryName);
        if (createdCat) {
             categoryId = createdCat._id;
        }
      }

      if (!categoryId) {
        toast.error('Please select a category');
        return;
      }

      const budgetItem = {
        name: vendorToBudget.name,
        estimatedCost: Number(vendorToBudget.cost) || 0,
        actualCost: Number(vendorToBudget.cost) || 0,
        paid: vendorToBudget.paymentStatus === 'paid',
        notes: `Vendor: ${vendorToBudget.serviceType}`
      };

      await addBudgetItem(id, categoryId, budgetItem);
      toast.success('Added to budget successfully');
      setOpenBudgetDialog(false);
      setVendorToBudget(null);
      setNewCategoryName('');
      
      // Reload budget to get updates
      const budgetResponse = await getBudget(id);
      setBudget(budgetResponse.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to add to budget');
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
          <Typography variant="h4">Vendor Coordination</Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Paper sx={{ p: 2, bgcolor: 'primary.light', color: 'white' }}>
              <Typography variant="caption">Total Cost</Typography>
              <Typography variant="h6">${totalCost.toLocaleString()}</Typography>
            </Paper>
            <Paper sx={{ p: 2, bgcolor: 'success.light', color: 'white' }}>
              <Typography variant="caption">Total Paid</Typography>
              <Typography variant="h6">${totalPaid.toLocaleString()}</Typography>
            </Paper>
          </Box>
        </Box>

        {vendors.length === 0 ? (
          <Box sx={{ mt: 4, p: 4, textAlign: 'center', bgcolor: 'background.paper', borderRadius: 1 }}>
            <Typography variant="h6" color="textSecondary">
              No vendors added yet
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
              Add vendors to manage contracts, track payments, and coordinate services
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()} sx={{ mt: 2 }}>
              Add Vendor
            </Button>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {vendors.map((vendor) => (
              <Grid item xs={12} md={6} key={vendor._id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                      <Typography variant="h6">{vendor.name}</Typography>
                      <Box>
                        <Chip label={vendor.status} color={getStatusColor(vendor.status)} size="small" sx={{ mr: 1 }} />
                        <Chip label={vendor.serviceType} size="small" />
                      </Box>
                    </Box>

                    {vendor.contactName && (
                      <Typography variant="body2" color="textSecondary">
                        Contact: {vendor.contactName}
                      </Typography>
                    )}
                    {vendor.email && (
                      <Typography variant="body2" color="textSecondary">
                        📧 {vendor.email}
                      </Typography>
                    )}
                    {vendor.phone && (
                      <Typography variant="body2" color="textSecondary">
                        📞 {vendor.phone}
                      </Typography>
                    )}

                    <Divider sx={{ my: 2 }} />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography variant="body2" color="textSecondary">
                          Cost: ${vendor.cost || 0}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          Deposit: ${vendor.depositPaid || 0}
                        </Typography>
                      </Box>
                      <Chip
                        label={vendor.paymentStatus}
                        color={getPaymentColor(vendor.paymentStatus)}
                        size="small"
                      />
                    </Box>

                    {vendor.contractDetails && (
                      <Typography variant="body2" sx={{ mt: 2 }}>
                        {vendor.contractDetails}
                      </Typography>
                    )}
                  </CardContent>
                  <CardActions>
                    <IconButton size="small" onClick={() => handleOpenChat(vendor)} title="Chat">
                      <ChatIcon />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleOpenBudgetDialog(vendor)} title="Add to Budget">
                      <AttachMoneyIcon />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleOpenDialog(vendor)} title="Edit">
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(vendor._id)} color="error" title="Delete">
                      <DeleteIcon />
                    </IconButton>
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
          onClick={() => handleOpenDialog()}
        >
          <AddIcon />
        </Fab>

        {/* Add/Edit Vendor Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>{editingVendor ? 'Edit Vendor' : 'Add Vendor'}</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Vendor Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Service Type"
                    name="serviceType"
                    value={formData.serviceType}
                    onChange={handleChange}
                  >
                    <MenuItem value="catering">Catering</MenuItem>
                    <MenuItem value="decoration">Decoration</MenuItem>
                    <MenuItem value="photography">Photography</MenuItem>
                    <MenuItem value="videography">Videography</MenuItem>
                    <MenuItem value="music">Music</MenuItem>
                    <MenuItem value="venue">Venue</MenuItem>
                    <MenuItem value="transportation">Transportation</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Contact Person"
                    name="contactName"
                    value={formData.contactName}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="confirmed">Confirmed</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="cancelled">Cancelled</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Total Cost"
                    name="cost"
                    type="number"
                    value={formData.cost}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Deposit Paid"
                    name="depositPaid"
                    type="number"
                    value={formData.depositPaid}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    select
                    label="Payment Status"
                    name="paymentStatus"
                    value={formData.paymentStatus}
                    onChange={handleChange}
                  >
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="partial">Partial</MenuItem>
                    <MenuItem value="paid">Paid</MenuItem>
                    <MenuItem value="overdue">Overdue</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Contract Details"
                    name="contractDetails"
                    value={formData.contractDetails}
                    onChange={handleChange}
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    multiline
                    rows={2}
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained" disabled={!formData.name}>
              {editingVendor ? 'Update' : 'Add'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Chat Dialog */}
        <Dialog open={openChatDialog} onClose={handleCloseChat} maxWidth="sm" fullWidth>
          <DialogTitle>Chat with {selectedVendor?.name}</DialogTitle>
          <DialogContent>
            <Box sx={{ minHeight: 300, mb: 2 }}>
              <Typography variant="body2" color="textSecondary" align="center" sx={{ mt: 4 }}>
                Real-time chat feature - Messages will appear here
              </Typography>
            </Box>
            <TextField
              fullWidth
              placeholder="Type your message..."
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseChat}>Close</Button>
            <Button onClick={handleSendMessage} variant="contained" disabled={!chatMessage}>
              Send
            </Button>
          </DialogActions>
        </Dialog>
        {/* Add to Budget Dialog */}
        <Dialog open={openBudgetDialog} onClose={() => setOpenBudgetDialog(false)}>
          <DialogTitle>Add to Budget</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2, minWidth: 300 }}>
              <Typography variant="body2" gutterBottom>
                Add <strong>{vendorToBudget?.name}</strong> to your budget?
              </Typography>
              <Typography variant="body2" gutterBottom>
                Cost: ${vendorToBudget?.cost}
              </Typography>
              
              <TextField
                fullWidth
                select
                label="Select Budget Category"
                value={selectedBudgetCategory}
                onChange={(e) => setSelectedBudgetCategory(e.target.value)}
                sx={{ mt: 2 }}
              >
                {budget?.categories?.map((category) => (
                  <MenuItem key={category._id} value={category._id}>
                    {category.name}
                  </MenuItem>
                ))}
                <Divider />
                <MenuItem value="new">
                  <em>+ Create New Category</em>
                </MenuItem>
              </TextField>

              {selectedBudgetCategory === 'new' && (
                <TextField
                  fullWidth
                  label="New Category Name"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  sx={{ mt: 2 }}
                />
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenBudgetDialog(false)}>Cancel</Button>
            <Button onClick={handleAddToBudget} variant="contained">
              Add to Budget
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
  );
};

export default VendorManagement;
