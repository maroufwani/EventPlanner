import api from './api';

// Get all events
export const getEvents = async (params) => {
  const response = await api.get('/events', { params });
  return response.data;
};

// Get event stats
export const getEventStats = async () => {
  const response = await api.get('/events/stats');
  return response.data;
};

// Get single event
export const getEvent = async (id) => {
  const response = await api.get(`/events/${id}`);
  return response.data;
};

// Create event
export const createEvent = async (eventData) => {
  const response = await api.post('/events', eventData);
  return response.data;
};

// Update event
export const updateEvent = async (id, eventData) => {
  const response = await api.put(`/events/${id}`, eventData);
  return response.data;
};

// Delete event
export const deleteEvent = async (id) => {
  const response = await api.delete(`/events/${id}`);
  return response.data;
};

// Get guests for event
export const getGuests = async (eventId, params) => {
  const response = await api.get(`/guests/event/${eventId}`, { params });
  return response.data;
};

// Add guest
export const addGuest = async (guestData) => {
  const response = await api.post('/guests', guestData);
  return response.data;
};

// Update guest
export const updateGuest = async (id, guestData) => {
  const response = await api.put(`/guests/${id}`, guestData);
  return response.data;
};

// Delete guest
export const deleteGuest = async (id) => {
  const response = await api.delete(`/guests/${id}`);
  return response.data;
};

// Get vendors for event
export const getVendors = async (eventId, params) => {
  const response = await api.get(`/vendors/event/${eventId}`, { params });
  return response.data;
};

// Get all registered vendors (users with role 'vendor')
export const getRegisteredVendors = async () => {
  const response = await api.get('/vendors/registered');
  return response.data;
};

// Add vendor
export const addVendor = async (vendorData) => {
  const response = await api.post('/vendors', vendorData);
  return response.data;
};

// Update vendor
export const updateVendor = async (id, vendorData) => {
  const response = await api.put(`/vendors/${id}`, vendorData);
  return response.data;
};

// Delete vendor
export const deleteVendor = async (id) => {
  const response = await api.delete(`/vendors/${id}`);
  return response.data;
};

// Get budget for event
export const getBudget = async (eventId) => {
  const response = await api.get(`/budgets/event/${eventId}`);
  return response.data;
};

// Update budget
export const updateBudget = async (eventId, budgetData) => {
  const response = await api.put(`/budgets/event/${eventId}`, budgetData);
  return response.data;
};

// Add budget category
export const addBudgetCategory = async (eventId, categoryData) => {
  const response = await api.post(`/budgets/event/${eventId}/category`, categoryData);
  return response.data;
};

// Add budget item
export const addBudgetItem = async (eventId, categoryId, itemData) => {
  const response = await api.post(`/budgets/event/${eventId}/category/${categoryId}/item`, itemData);
  return response.data;
};

// Get timeline for event
export const getTimeline = async (eventId, params) => {
  const response = await api.get(`/timeline/event/${eventId}`, { params });
  return response.data;
};

// Create milestone
export const createMilestone = async (milestoneData) => {
  const response = await api.post('/timeline', milestoneData);
  return response.data;
};

// Update milestone
export const updateMilestone = async (id, milestoneData) => {
  const response = await api.put(`/timeline/${id}`, milestoneData);
  return response.data;
};

// Delete milestone
export const deleteMilestone = async (id) => {
  const response = await api.delete(`/timeline/${id}`);
  return response.data;
};

// Get seating chart for event
export const getSeatingChart = async (eventId) => {
  const response = await api.get(`/seating/event/${eventId}`);
  return response.data;
};

// Update seating chart
export const updateSeatingChart = async (eventId, chartData) => {
  const response = await api.put(`/seating/event/${eventId}`, chartData);
  return response.data;
};

// Add table
export const addTable = async (eventId, tableData) => {
  const response = await api.post(`/seating/event/${eventId}/table`, tableData);
  return response.data;
};

// Assign guest to seat
export const assignSeat = async (eventId, assignmentData) => {
  const response = await api.post(`/seating/event/${eventId}/assign`, assignmentData);
  return response.data;
};

// Assign multiple guests to seats
export const assignSeats = async (eventId, assignmentData) => {
  const response = await api.post(`/seating/event/${eventId}/assign-batch`, assignmentData);
  return response.data;
};

// Unassign guest from seat
export const unassignSeat = async (eventId, guestId) => {
  const response = await api.delete(`/seating/event/${eventId}/unassign/${guestId}`);
  return response.data;
};

// Unassign multiple guests from seats
export const unassignSeats = async (eventId, guests) => {
  const response = await api.post(`/seating/event/${eventId}/unassign-batch`, { guests });
  return response.data;
};

// Delete table

// Delete table
export const deleteTable = async (eventId, tableId) => {
  const response = await api.delete(`/seating/event/${eventId}/table/${tableId}`);
  return response.data;
};
