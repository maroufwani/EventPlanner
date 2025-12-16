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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  LinearProgress,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { getBudget, updateBudget, addBudgetCategory, addBudgetItem } from '../services/eventService';
import { toast } from 'react-toastify';

const BudgetPlanner = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [budget, setBudget] = useState(null);
  const [totals, setTotals] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openCategoryDialog, setOpenCategoryDialog] = useState(false);
  const [openItemDialog, setOpenItemDialog] = useState(false);
  const [openBudgetDialog, setOpenBudgetDialog] = useState(false);
  const [openEditItemDialog, setOpenEditItemDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [categoryName, setCategoryName] = useState('');
  const [totalBudget, setTotalBudget] = useState('');
  const [itemData, setItemData] = useState({
    name: '',
    estimatedCost: '',
    actualCost: '',
    paid: false,
    notes: ''
  });

  useEffect(() => {
    loadBudget();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadBudget = async () => {
    try {
      const response = await getBudget(id);
      setBudget(response.data);
      setTotals(response.data.totals);
      setTotalBudget(response.data.totalBudget);
    } catch (error) {
      toast.error('Failed to load budget');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!categoryName) return;
    try {
      await addBudgetCategory(id, { name: categoryName });
      toast.success('Category added successfully');
      setCategoryName('');
      setOpenCategoryDialog(false);
      loadBudget();
    } catch (error) {
      toast.error('Failed to add category');
    }
  };

  const handleAddItem = async () => {
    if (!itemData.name || !itemData.estimatedCost) return;
    try {
      await addBudgetItem(id, selectedCategory, itemData);
      toast.success('Budget item added successfully');
      setItemData({ name: '', estimatedCost: '', actualCost: '', paid: false, notes: '' });
      setOpenItemDialog(false);
      loadBudget();
    } catch (error) {
      toast.error('Failed to add item');
    }
  };

  const handleUpdateTotalBudget = async () => {
    try {
      await updateBudget(id, { totalBudget: parseFloat(totalBudget) });
      toast.success('Total budget updated');
      setOpenBudgetDialog(false);
      loadBudget();
    } catch (error) {
      toast.error('Failed to update budget');
    }
  };

  const handleItemChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setItemData({
      ...itemData,
      [e.target.name]: value
    });
  };

  const handleEditItem = (categoryId, item) => {
    setSelectedCategory(categoryId);
    setEditingItem(item);
    setItemData({
      name: item.name,
      estimatedCost: item.estimatedCost,
      actualCost: item.actualCost || '',
      paid: item.paid,
      notes: item.notes || ''
    });
    setOpenEditItemDialog(true);
  };

  const handleUpdateItem = async () => {
    try {
      const categoryIndex = budget.categories.findIndex(c => c._id === selectedCategory);
      const updatedCategories = [...budget.categories];
      const itemIndex = updatedCategories[categoryIndex].items.findIndex(i => i._id === editingItem._id);
      updatedCategories[categoryIndex].items[itemIndex] = { ...editingItem, ...itemData };
      
      await updateBudget(id, { categories: updatedCategories });
      toast.success('Item updated successfully');
      setOpenEditItemDialog(false);
      setEditingItem(null);
      loadBudget();
    } catch (error) {
      toast.error('Failed to update item');
    }
  };

  const handleDeleteItem = async (categoryId, itemId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      const categoryIndex = budget.categories.findIndex(c => c._id === categoryId);
      const updatedCategories = [...budget.categories];
      updatedCategories[categoryIndex].items = updatedCategories[categoryIndex].items.filter(i => i._id !== itemId);
      
      await updateBudget(id, { categories: updatedCategories });
      toast.success('Item deleted successfully');
      loadBudget();
    } catch (error) {
      toast.error('Failed to delete item');
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Are you sure you want to delete this category and all its items?')) return;
    
    try {
      const updatedCategories = budget.categories.filter(c => c._id !== categoryId);
      await updateBudget(id, { categories: updatedCategories });
      toast.success('Category deleted successfully');
      loadBudget();
    } catch (error) {
      toast.error('Failed to delete category');
    }
  };

  const getBudgetStatus = () => {
    if (!totals) return { color: 'info', text: 'On Track' };
    const percent = totals.percentSpent;
    if (percent >= 100) return { color: 'error', text: 'Over Budget' };
    if (percent >= 90) return { color: 'warning', text: 'Near Limit' };
    return { color: 'success', text: 'On Track' };
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  const budgetStatus = getBudgetStatus();

  return (
    <Container maxWidth="lg" sx={{ mb: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(`/events/${id}`)} sx={{ mb: 2 }}>
          Back to Event
        </Button>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">Budget Planner</Typography>
          <Button variant="outlined" onClick={() => setOpenBudgetDialog(true)}>
            Set Total Budget
          </Button>
        </Box>

        {/* Budget Overview */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Total Budget</Typography>
                <Typography variant="h4">${budget?.totalBudget || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Estimated</Typography>
                <Typography variant="h4">${totals?.totalEstimated || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card sx={{ bgcolor: budgetStatus.color === 'error' ? 'error.light' : budgetStatus.color === 'warning' ? 'warning.light' : 'success.light' }}>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Actual Spent</Typography>
                <Typography variant="h4">${totals?.totalActual || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>Remaining</Typography>
                <Typography variant="h4">${totals?.remaining || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Budget Progress */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">Budget Progress</Typography>
            <Chip label={budgetStatus.text} color={budgetStatus.color} />
          </Box>
          <LinearProgress
            variant="determinate"
            value={Math.min(totals?.percentSpent || 0, 100)}
            color={budgetStatus.color}
            sx={{ height: 10, borderRadius: 5 }}
          />
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            {totals?.percentSpent?.toFixed(1)}% of budget spent
          </Typography>
          {totals && totals.percentSpent >= 90 && (
            <Alert severity="warning" sx={{ mt: 2 }} icon={<WarningIcon />}>
              You're approaching your budget limit! Consider reviewing your expenses.
            </Alert>
          )}
        </Paper>

        {/* Budget Categories */}
        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5">Budget Categories</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenCategoryDialog(true)}>
            Add Category
          </Button>
        </Box>

        {budget?.categories?.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="textSecondary">No budget categories yet. Add one to get started!</Typography>
          </Paper>
        ) : (
          budget?.categories?.map((category) => {
            const categoryTotal = category.items.reduce((sum, item) => sum + (item.actualCost || 0), 0);
            const categoryEstimated = category.items.reduce((sum, item) => sum + (item.estimatedCost || 0), 0);
            
            return (
              <Paper key={category._id} sx={{ p: 3, mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">{category.name}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ textAlign: 'right', mr: 2 }}>
                      <Typography variant="body2" color="textSecondary">
                        Estimated: ${categoryEstimated} | Actual: ${categoryTotal}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      startIcon={<AddIcon />}
                      onClick={() => {
                        setSelectedCategory(category._id);
                        setOpenItemDialog(true);
                      }}
                    >
                      Add Item
                    </Button>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDeleteCategory(category._id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>

                {category.items.length === 0 ? (
                  <Typography variant="body2" color="textSecondary">No items in this category</Typography>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Item</TableCell>
                        <TableCell align="right">Estimated</TableCell>
                        <TableCell align="right">Actual</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Notes</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {category.items.map((item) => (
                        <TableRow key={item._id}>
                          <TableCell>{item.name}</TableCell>
                          <TableCell align="right">${item.estimatedCost}</TableCell>
                          <TableCell align="right">${item.actualCost || 0}</TableCell>
                          <TableCell>
                            <Chip
                              label={item.paid ? 'Paid' : 'Pending'}
                              color={item.paid ? 'success' : 'default'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{item.notes || '-'}</TableCell>
                          <TableCell align="right">
                            <IconButton size="small" onClick={() => handleEditItem(category._id, item)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" color="error" onClick={() => handleDeleteItem(category._id, item._id)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </Paper>
            );
          })
        )}

        {/* Add Category Dialog */}
        <Dialog open={openCategoryDialog} onClose={() => setOpenCategoryDialog(false)}>
          <DialogTitle>Add Budget Category</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Category Name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              margin="normal"
              placeholder="e.g., Venue, Catering, Entertainment"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenCategoryDialog(false)}>Cancel</Button>
            <Button onClick={handleAddCategory} variant="contained" disabled={!categoryName}>
              Add
            </Button>
          </DialogActions>
        </Dialog>

        {/* Add Item Dialog */}
        <Dialog open={openItemDialog} onClose={() => setOpenItemDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Add Budget Item</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <TextField
                fullWidth
                label="Item Name"
                name="name"
                value={itemData.name}
                onChange={handleItemChange}
                required
                margin="normal"
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Estimated Cost"
                    name="estimatedCost"
                    type="number"
                    value={itemData.estimatedCost}
                    onChange={handleItemChange}
                    required
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Actual Cost"
                    name="actualCost"
                    type="number"
                    value={itemData.actualCost}
                    onChange={handleItemChange}
                    margin="normal"
                  />
                </Grid>
              </Grid>
              <TextField
                fullWidth
                label="Notes"
                name="notes"
                value={itemData.notes}
                onChange={handleItemChange}
                multiline
                rows={2}
                margin="normal"
              />
              <Box sx={{ mt: 2 }}>
                <label>
                  <input
                    type="checkbox"
                    name="paid"
                    checked={itemData.paid}
                    onChange={handleItemChange}
                  />
                  {' '}Mark as Paid
                </label>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenItemDialog(false)}>Cancel</Button>
            <Button onClick={handleAddItem} variant="contained" disabled={!itemData.name || !itemData.estimatedCost}>
              Add
            </Button>
          </DialogActions>
        </Dialog>

        {/* Set Total Budget Dialog */}
        <Dialog open={openBudgetDialog} onClose={() => setOpenBudgetDialog(false)}>
          <DialogTitle>Set Total Budget</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Total Budget Amount"
              type="number"
              value={totalBudget}
              onChange={(e) => setTotalBudget(e.target.value)}
              margin="normal"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenBudgetDialog(false)}>Cancel</Button>
            <Button onClick={handleUpdateTotalBudget} variant="contained">
              Update
            </Button>
          </DialogActions>
        </Dialog>

        {/* Edit Item Dialog */}
        <Dialog open={openEditItemDialog} onClose={() => setOpenEditItemDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Budget Item</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <TextField
                fullWidth
                label="Item Name"
                name="name"
                value={itemData.name}
                onChange={handleItemChange}
                required
                margin="normal"
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Estimated Cost"
                    name="estimatedCost"
                    type="number"
                    value={itemData.estimatedCost}
                    onChange={handleItemChange}
                    required
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Actual Cost"
                    name="actualCost"
                    type="number"
                    value={itemData.actualCost}
                    onChange={handleItemChange}
                    margin="normal"
                  />
                </Grid>
              </Grid>
              <TextField
                fullWidth
                label="Notes"
                name="notes"
                value={itemData.notes}
                onChange={handleItemChange}
                multiline
                rows={2}
                margin="normal"
              />
              <Box sx={{ mt: 2 }}>
                <label>
                  <input
                    type="checkbox"
                    name="paid"
                    checked={itemData.paid}
                    onChange={handleItemChange}
                  />
                  {' '}Mark as Paid
                </label>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenEditItemDialog(false)}>Cancel</Button>
            <Button onClick={handleUpdateItem} variant="contained" disabled={!itemData.name || !itemData.estimatedCost}>
              Update
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
  );
};

export default BudgetPlanner;
