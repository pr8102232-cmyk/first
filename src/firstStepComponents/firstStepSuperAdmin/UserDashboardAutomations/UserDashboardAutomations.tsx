import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Avatar,
  Tooltip,
  Switch,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  FileText,
  Upload,
  Clock,
  CheckCircle,
  Plus,
  Users,
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector } from 'react-redux';

// Styled Card Component for consistent design
const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 6,
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(226, 232, 240, 0.8)',
  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  overflow: 'hidden',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    border: '1px solid rgba(226, 232, 240, 1)',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '3px',
    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
    opacity: 0,
    transition: 'opacity 0.3s ease',
  },
  '&:hover::before': {
    opacity: 1,
  },
}));

// Mock data for user documents and tasks
const mockUsers = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
    avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=400',
    subscription: 'premium',
    documents: [
      { id: 1, name: 'Initial Resume.pdf', type: 'resume', uploadedDate: '2024-01-15', status: 'uploaded' },
      { id: 2, name: 'Invoice_001.pdf', type: 'invoice', uploadedDate: '2024-01-16', status: 'uploaded' },
      { id: 3, name: 'Payment_Receipt.pdf', type: 'receipt', uploadedDate: '2024-01-16', status: 'uploaded' },
      { id: 4, name: 'Terms_Conditions.pdf', type: 'terms', uploadedDate: '2024-01-10', status: 'uploaded' },
      { id: 5, name: 'Welcome_Letter.pdf', type: 'welcome', uploadedDate: '2024-01-15', status: 'uploaded' }
    ],
    tasks: [
      { id: 1, name: 'Intake Form', type: 'form', status: 'completed', dueDate: '2024-01-20' },
      { id: 2, name: 'Bi-weekly Survey 1', type: 'survey', status: 'pending', dueDate: '2024-01-29' },
      { id: 3, name: 'Bi-weekly Survey 2', type: 'survey', status: 'pending', dueDate: '2024-02-12' }
    ]
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400',
    subscription: 'premium',
    documents: [
      { id: 1, name: 'Initial Resume.pdf', type: 'resume', uploadedDate: '2024-01-10', status: 'uploaded' },
      { id: 2, name: 'Invoice_002.pdf', type: 'invoice', uploadedDate: '2024-01-11', status: 'uploaded' },
      { id: 3, name: 'Payment_Receipt.pdf', type: 'receipt', uploadedDate: '2024-01-11', status: 'uploaded' },
      { id: 4, name: 'Terms_Conditions.pdf', type: 'terms', uploadedDate: '2024-01-10', status: 'uploaded' },
      { id: 5, name: 'Welcome_Letter.pdf', type: 'welcome', uploadedDate: '2024-01-10', status: 'uploaded' }
    ],
    tasks: [
      { id: 1, name: 'Intake Form', type: 'form', status: 'completed', dueDate: '2024-01-15' },
      { id: 2, name: 'Bi-weekly Survey 1', type: 'survey', status: 'completed', dueDate: '2024-01-24' },
      { id: 3, name: 'Bi-weekly Survey 2', type: 'survey', status: 'pending', dueDate: '2024-02-07' }
    ]
  }
];

const UserDashboardAutomations: React.FC = () => {
  const theme = useTheme();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const userName = backendUser?.name || backendUser?.given_name || 'Super Admin User';
  
  // State management
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isCustomDocumentModalOpen, setIsCustomDocumentModalOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    documentType: '',
    file: null as File | null,
    description: ''
  });
  const [taskForm, setTaskForm] = useState({
    taskName: '',
    taskType: '',
    dueDate: '',
    description: ''
  });
  const [customDocumentForm, setCustomDocumentForm] = useState({
    documentName: '',
    file: null as File | null,
    description: ''
  });

  // Debug logging
  console.log('🎯 User Dashboard Automations Rendered:', {
    userName,
    selectedUsers,
    timestamp: new Date().toISOString()
  });

  const handleUserSelection = (user: any, isSelected: boolean) => {
    if (isSelected) {
      setSelectedUsers(prev => [...prev, user]);
    } else {
      setSelectedUsers(prev => prev.filter(u => u.id !== user.id));
    }
  };

  const handleSelectAllUsers = () => {
    if (selectedUsers.length === mockUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers([...mockUsers]);
    }
  };

  const handleUploadDocument = () => {
    if (selectedUsers.length === 0) {
      alert('Please select at least one user');
      return;
    }
    setUploadForm({
      documentType: '',
      file: null,
      description: ''
    });
    setIsUploadModalOpen(true);
  };

  const handleCreateTask = () => {
    if (selectedUsers.length === 0) {
      alert('Please select at least one user');
      return;
    }
    setTaskForm({
      taskName: '',
      taskType: '',
      dueDate: '',
      description: ''
    });
    setIsTaskModalOpen(true);
  };

  const handleCreateCustomDocument = () => {
    if (selectedUsers.length === 0) {
      alert('Please select at least one user');
      return;
    }
    setCustomDocumentForm({
      documentName: '',
      file: null,
      description: ''
    });
    setIsCustomDocumentModalOpen(true);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
  };

  const handleCloseTaskModal = () => {
    setIsTaskModalOpen(false);
  };

  const handleCloseCustomDocumentModal = () => {
    setIsCustomDocumentModalOpen(false);
  };

  const handleUploadSubmit = () => {
    console.log('Uploading document for users:', selectedUsers.map(u => u.id), uploadForm);
    // Here you would typically send the data to your backend
    alert(`Document uploaded for ${selectedUsers.length} user(s)!`);
    handleCloseUploadModal();
  };

  const handleTaskSubmit = () => {
    console.log('Creating task for users:', selectedUsers.map(u => u.id), taskForm);
    // Here you would typically send the data to your backend
    alert(`Task created for ${selectedUsers.length} user(s)!`);
    handleCloseTaskModal();
  };

  const handleCustomDocumentSubmit = () => {
    console.log('Creating custom document for users:', selectedUsers.map(u => u.id), customDocumentForm);
    // Here you would typically send the data to your backend
    alert(`Custom document created for ${selectedUsers.length} user(s)!`);
    handleCloseCustomDocumentModal();
  };


  return (
    <Box sx={{ p: 3, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.text.primary, mb: 1 }}>
          User Dashboard Automations
        </Typography>
        <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
          Manage user documents, tasks, and automated workflows across the platform.
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' },
        gap: 3,
        mb: 4
      }}>
        <StyledCard sx={{ p: 3, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <FileText size={24} color={theme.palette.primary.main} />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.main, mb: 1 }}>
            {mockUsers.reduce((total, user) => total + user.documents.length, 0)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Total Documents
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: 3, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <CheckCircle size={24} color="#10b981" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#10b981', mb: 1 }}>
            {mockUsers.reduce((total, user) => total + user.tasks.filter(t => t.status === 'completed').length, 0)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Completed Tasks
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: 3, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <Clock size={24} color="#f59e0b" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#f59e0b', mb: 1 }}>
            {mockUsers.reduce((total, user) => total + user.tasks.filter(t => t.status === 'pending').length, 0)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Pending Tasks
          </Typography>
        </StyledCard>

        <StyledCard sx={{ p: 3, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <Users size={24} color="#8b5cf6" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#8b5cf6', mb: 1 }}>
            {mockUsers.length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Active Users
          </Typography>
        </StyledCard>
      </Box>

      {/* Users Overview */}
      <StyledCard sx={{ p: 4, mb: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 3
          }}
        >
          User Overview
        </Typography>

        {/* Bulk Actions */}
        {selectedUsers.length > 0 && (
          <Box sx={{ mb: 3, p: 2, background: theme.palette.primary.light + '20', borderRadius: 2 }}>
            <Typography variant="h6" sx={{ mb: 2, color: theme.palette.primary.main }}>
              Bulk Actions for {selectedUsers.length} selected user(s)
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                startIcon={<Upload size={16} />}
                onClick={handleUploadDocument}
                sx={{
                  background: theme.palette.primary.main,
                  '&:hover': { background: theme.palette.primary.dark }
                }}
              >
                Upload Document
              </Button>
              <Button
                variant="contained"
                startIcon={<Plus size={16} />}
                onClick={handleCreateTask}
                sx={{
                  background: '#10b981',
                  '&:hover': { background: '#059669' }
                }}
              >
                Create Task
              </Button>
              <Button
                variant="contained"
                startIcon={<FileText size={16} />}
                onClick={handleCreateCustomDocument}
                sx={{
                  background: '#8b5cf6',
                  '&:hover': { background: '#7c3aed' }
                }}
              >
                Custom Document
              </Button>
            </Box>
          </Box>
        )}

        <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ background: theme.palette.grey[50] }}>
                <TableCell sx={{ fontWeight: 600 }}>
                  <Checkbox
                    checked={selectedUsers.length === mockUsers.length}
                    indeterminate={selectedUsers.length > 0 && selectedUsers.length < mockUsers.length}
                    onChange={handleSelectAllUsers}
                  />
                  User
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Documents</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Tasks</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Last Activity</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockUsers.map((user) => {
                const isSelected = selectedUsers.some(u => u.id === user.id);
                return (
                  <TableRow key={user.id} hover selected={isSelected}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Checkbox
                          checked={isSelected}
                          onChange={(e) => handleUserSelection(user, e.target.checked)}
                        />
                        <Avatar src={user.avatar} sx={{ width: 40, height: 40 }} />
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {user.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {user.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2">
                          {user.documents.length} files
                        </Typography>
                        <Chip
                          label={user.documents.filter(d => d.status === 'uploaded').length}
                          size="small"
                          color="success"
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2">
                          {user.tasks.length} tasks
                        </Typography>
                        <Chip
                          label={user.tasks.filter(t => t.status === 'completed').length}
                          size="small"
                          color="success"
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date().toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="Upload Document">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedUsers([user]);
                              handleUploadDocument();
                            }}
                            sx={{ color: theme.palette.primary.main }}
                          >
                            <Upload size={16} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Create Task">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedUsers([user]);
                              handleCreateTask();
                            }}
                            sx={{ color: '#10b981' }}
                          >
                            <Plus size={16} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </StyledCard>


      {/* Task Automation Section */}
      <StyledCard sx={{ p: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 3
          }}
        >
          Task Automation
        </Typography>

        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          gap: 3
        }}>
          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)',
            border: `1px solid ${theme.palette.info.light}`
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.info.dark, mb: 2 }}>
              Intake Form
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Automatically enabled after premium upgrade. Users can access immediately.
            </Typography>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Auto-enable for premium users"
            />
          </Box>

          <Box sx={{
            p: 3,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #f0fdf4 0%, #f7fee7 100%)',
            border: `1px solid #86efac`
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#166534', mb: 2 }}>
              Bi-weekly Surveys
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Survey 1 after 2 weeks, Survey 2 after 4 weeks from subscription start.
            </Typography>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Auto-schedule surveys"
            />
          </Box>
        </Box>
      </StyledCard>

      {/* Upload Document Modal */}
      <Dialog
        open={isUploadModalOpen}
        onClose={handleCloseUploadModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2
        }}>
          Upload Document for {selectedUsers.length} user(s)
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Document Type</InputLabel>
              <Select
                value={uploadForm.documentType}
                label="Document Type"
                onChange={(e) => setUploadForm(prev => ({ ...prev, documentType: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="resume">Initial Resume</MenuItem>
                <MenuItem value="invoice">Invoice</MenuItem>
                <MenuItem value="receipt">Payment Receipt</MenuItem>
                <MenuItem value="terms">Terms & Conditions</MenuItem>
                <MenuItem value="welcome">Welcome Letter</MenuItem>
              </Select>
            </FormControl>

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                Upload File
              </Typography>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                onChange={(e) => setUploadForm(prev => ({ 
                  ...prev, 
                  file: e.target.files?.[0] || null 
                }))}
                style={{ display: 'none' }}
                id="document-upload"
              />
              <label htmlFor="document-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<Upload size={16} />}
                  sx={{
                    borderColor: theme.palette.grey[400],
                    color: theme.palette.text.primary,
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                      backgroundColor: theme.palette.primary.light + '10'
                    },
                    borderRadius: 2,
                    px: 3,
                    py: 1
                  }}
                >
                  Choose File
                </Button>
              </label>
              {uploadForm.file && (
                <Typography variant="body2" sx={{ mt: 1, color: theme.palette.primary.main }}>
                  {uploadForm.file.name}
                </Typography>
              )}
            </Box>

            <TextField
              fullWidth
              label="Description (Optional)"
              multiline
              rows={3}
              value={uploadForm.description}
              onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseUploadModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUploadSubmit}
            variant="contained"
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { background: theme.palette.primary.dark },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Upload Document
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Task Modal */}
      <Dialog
        open={isTaskModalOpen}
        onClose={handleCloseTaskModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2
        }}>
          Create Task for {selectedUsers.length} user(s)
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              fullWidth
              label="Task Name"
              value={taskForm.taskName}
              onChange={(e) => setTaskForm(prev => ({ ...prev, taskName: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <FormControl fullWidth>
              <InputLabel>Task Type</InputLabel>
              <Select
                value={taskForm.taskType}
                label="Task Type"
                onChange={(e) => setTaskForm(prev => ({ ...prev, taskType: e.target.value }))}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="intake-form">Intake Form</MenuItem>
                <MenuItem value="payment-link">Payment Link</MenuItem>
                <MenuItem value="custom-document">Custom Document</MenuItem>
                <MenuItem value="survey">Survey</MenuItem>
                <MenuItem value="document">Document Review</MenuItem>
                <MenuItem value="meeting">Meeting</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Due Date"
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm(prev => ({ ...prev, dueDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={taskForm.description}
              onChange={(e) => setTaskForm(prev => ({ ...prev, description: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseTaskModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleTaskSubmit}
            variant="contained"
            sx={{
              background: theme.palette.primary.main,
              '&:hover': { background: theme.palette.primary.dark },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Create Task
          </Button>
        </DialogActions>
      </Dialog>

      {/* Custom Document Modal */}
      <Dialog
        open={isCustomDocumentModalOpen}
        onClose={handleCloseCustomDocumentModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Rotunda Regular, sans-serif",
          fontWeight: 700,
          color: theme.palette.primary.main,
          pb: 2
        }}>
          Create Custom Document for {selectedUsers.length} user(s)
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              fullWidth
              label="Document Name"
              value={customDocumentForm.documentName}
              onChange={(e) => setCustomDocumentForm(prev => ({ ...prev, documentName: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                Upload File
              </Typography>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                onChange={(e) => setCustomDocumentForm(prev => ({ 
                  ...prev, 
                  file: e.target.files?.[0] || null 
                }))}
                style={{ display: 'none' }}
                id="custom-document-upload"
              />
              <label htmlFor="custom-document-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<Upload size={16} />}
                  sx={{
                    borderColor: theme.palette.grey[400],
                    color: theme.palette.text.primary,
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                      backgroundColor: theme.palette.primary.light + '10'
                    },
                    borderRadius: 2,
                    px: 3,
                    py: 1
                  }}
                >
                  Choose File
                </Button>
              </label>
              {customDocumentForm.file && (
                <Typography variant="body2" sx={{ mt: 1, color: theme.palette.primary.main }}>
                  {customDocumentForm.file.name}
                </Typography>
              )}
            </Box>

            <TextField
              fullWidth
              label="Description (Optional)"
              multiline
              rows={3}
              value={customDocumentForm.description}
              onChange={(e) => setCustomDocumentForm(prev => ({ ...prev, description: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseCustomDocumentModal}
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCustomDocumentSubmit}
            variant="contained"
            sx={{
              background: '#8b5cf6',
              '&:hover': { background: '#7c3aed' },
              px: 3,
              py: 1,
              fontWeight: 600,
              borderRadius: 2
            }}
          >
            Create Custom Document
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserDashboardAutomations;
