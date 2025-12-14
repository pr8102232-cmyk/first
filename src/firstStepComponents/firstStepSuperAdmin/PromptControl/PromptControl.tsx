import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  TextField,
  CircularProgress,
  Snackbar,
  Alert,
  Chip,
  Tab,
  Tabs,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  Save,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector } from 'react-redux';

// Styled Card Component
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

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`prompt-tabpanel-${index}`}
      aria-labelledby={`prompt-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const PromptControl: React.FC = () => {
  const theme = useTheme();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  
  // State management
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState<any>(null);
  const [editedPrompts, setEditedPrompts] = useState<any>({});
  const [description, setDescription] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  
  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });

  // Prompt field labels
  const promptFields = [
    { key: 'system', label: 'System Prompt', description: 'Base system instructions for the AI' },
    { key: 'initial', label: 'Initial Generation', description: 'Prompt for initial resume generation' },
    { key: 'full_regeneration', label: 'Full Regeneration', description: 'Prompt for complete resume regeneration' },
    { key: 'ats_improvement', label: 'ATS Improvement', description: 'Prompt for ATS optimization' },
    { key: 'custom_improvement', label: 'Custom Improvement', description: 'Prompt for custom improvements' },
    { key: 'universal_guidelines', label: 'Universal Guidelines', description: 'General formatting guidelines' },
    { key: 'json_format', label: 'JSON Format', description: 'JSON structure specification' },
  ];

  // Fetch current active prompt
  useEffect(() => {
    fetchCurrentPrompt();
  }, []);

  const fetchCurrentPrompt = async () => {
    try {
      setLoading(true);
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
      
      const response = await fetch(`${API_BASE_URL}/firstStep/resumeBuilder/prompts`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Fetched prompt from DB:', result);
      
      if (result.prompt) {
        setCurrentPrompt(result.prompt);
        setEditedPrompts(result.prompt.prompts || {});
        setDescription(result.prompt.description || '');
        console.log('Prompt loaded successfully:', result.prompt);
      } else {
        setSnackbar({
          open: true,
          message: 'No prompt found in database. Please create a prompt first.',
          severity: 'warning'
        });
      }
    } catch (error: any) {
      console.error('Error fetching prompt:', error);
      setSnackbar({
        open: true,
        message: error.message || 'Failed to fetch prompts from database',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePromptChange = (field: string, value: string) => {
    setEditedPrompts((prev: any) => ({
      ...prev,
      [field]: value
    }));
    setHasChanges(true);
  };

  const handleSavePrompts = async () => {
    try {
      setSaving(true);
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

      const requestData = {
        promptId: currentPrompt._id,
        prompts: editedPrompts,
        description: description,
        createdBy: backendUser?.user_id || backendUser?.sub || ''
      };

      const response = await fetch(`${API_BASE_URL}/firstStep/resumeBuilder/prompts/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      setSnackbar({
        open: true,
        message: 'Prompts saved successfully',
        severity: 'success'
      });

      setHasChanges(false);
      await fetchCurrentPrompt(); // Refresh to get updated data
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.message || 'Failed to save prompts',
        severity: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading prompts from database...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 700, 
            color: theme.palette.primary.main, 
            mb: 1,
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }
          }}
        >
          Resume Prompt Control
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            color: theme.palette.text.secondary,
            fontSize: { xs: '0.875rem', sm: '1rem' }
          }}
        >
          Manage and edit resume generation prompts for the AI system. Changes are saved directly to the database.
        </Typography>
      </Box>

      {/* No Prompt Warning */}
      {!currentPrompt && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          No active prompt found in database. Please contact system administrator to create the initial prompt.
        </Alert>
      )}

      {/* Current Prompt Info */}
      {currentPrompt && (
        <StyledCard sx={{ p: { xs: 2, sm: 3 }, mb: { xs: 3, sm: 4 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                Resume Generation Prompts
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {currentPrompt.isActive && (
                  <Chip 
                    label="Active" 
                    color="success" 
                    size="small"
                    icon={<CheckCircle size={16} />}
                  />
                )}
                <Chip 
                  label={`Last Updated: ${new Date(currentPrompt.updatedAt).toLocaleString()}`} 
                  size="small"
                />
              </Box>
            </Box>
          </Box>
        </StyledCard>
      )}

      {/* Description Field */}
      <StyledCard sx={{ p: { xs: 2, sm: 3 }, mb: { xs: 3, sm: 4 } }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Description
        </Typography>
        <TextField
          fullWidth
          multiline
          rows={2}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setHasChanges(true);
          }}
          placeholder="Add a description for this prompt version (optional)"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
            }
          }}
        />
      </StyledCard>

      {/* Prompt Fields */}
      <StyledCard sx={{ p: { xs: 2, sm: 3 }, mb: { xs: 3, sm: 4 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Prompt Fields
          </Typography>
          {hasChanges && (
            <Chip 
              label="Unsaved Changes" 
              color="warning" 
              size="small"
              icon={<AlertCircle size={16} />}
            />
          )}
        </Box>

        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
        >
          {promptFields.map((field, index) => (
            <Tab 
              key={field.key} 
              label={field.label}
              id={`prompt-tab-${index}`}
              aria-controls={`prompt-tabpanel-${index}`}
            />
          ))}
        </Tabs>

        {promptFields.map((field, index) => (
          <TabPanel key={field.key} value={tabValue} index={index}>
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, color: theme.palette.text.secondary }}>
                {field.description}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={15}
                value={editedPrompts[field.key] || ''}
                onChange={(e) => handlePromptChange(field.key, e.target.value)}
                placeholder={`Enter ${field.label.toLowerCase()}...`}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    fontFamily: 'monospace',
                    fontSize: '0.875rem',
                  }
                }}
              />
              <Typography variant="caption" sx={{ mt: 1, display: 'block', color: theme.palette.text.secondary }}>
                {editedPrompts[field.key]?.length || 0} characters
              </Typography>
            </Box>
          </TabPanel>
        ))}
      </StyledCard>

      {/* Save Button */}
      {currentPrompt && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<Save size={20} />}
            onClick={handleSavePrompts}
            disabled={!hasChanges || saving}
            sx={{
              background: theme.palette.primary.main,
              px: 4,
              py: 1.5,
              '&:hover': { background: theme.palette.primary.dark },
              '&:disabled': {
                background: theme.palette.grey[300],
                color: theme.palette.grey[500]
              }
            }}
          >
            {saving ? 'Saving to Database...' : 'Save Changes to Database'}
          </Button>
        </Box>
      )}

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            width: '100%',
            fontWeight: 600,
            borderRadius: 2,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PromptControl;
