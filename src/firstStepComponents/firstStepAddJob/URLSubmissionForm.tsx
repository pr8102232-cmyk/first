import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Alert,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  Link, 
  CheckCircle, 
  XCircle, 
  Send, 
  AlertCircle,
  ExternalLink,
  Clock
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import { useSelector, useDispatch } from 'react-redux';
import { submitURLs } from '../../firstStepStore/firstStepReducer';

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: 16,
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  backdropFilter: 'blur(10px)',
  transition: 'all 0.3s ease',
  
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
  },
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
    },
    '&.Mui-focused': {
      backgroundColor: 'rgba(255, 255, 255, 1)',
    },
  },
}));

const StyledButton = styled(Button)(({ theme }) => ({
  borderRadius: 12,
  textTransform: 'none',
  fontWeight: 600,
  padding: '12px 24px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  '&:hover': {
    background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
  },
  '&:disabled': {
    background: '#e0e0e0',
    color: '#9e9e9e',
  },
}));

interface URLSubmissionFormProps {
  onClose?: () => void;
  isModal?: boolean;
}

const URLSubmissionForm: React.FC<URLSubmissionFormProps> = ({ onClose, isModal = false }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const backendUser = useSelector((state: any) => state.userInformation?.user);
  const userName = backendUser?.name || backendUser?.given_name || 'User';

  // Form state
  const [urls, setUrls] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });

  // URL validation state
  const [parsedUrls, setParsedUrls] = useState<string[]>([]);
  const [validUrls, setValidUrls] = useState<string[]>([]);
  const [invalidUrls, setInvalidUrls] = useState<string[]>([]);

  // Parse and validate URLs
  const parseAndValidateUrls = (urlText: string) => {
    const urlList = urlText
      .split(',')
      .map(url => url.trim())
      .filter(url => url.length > 0);

    setParsedUrls(urlList);

    const valid: string[] = [];
    const invalid: string[] = [];

    urlList.forEach(url => {
      try {
        new URL(url);
        if (url.startsWith('http://') || url.startsWith('https://')) {
          valid.push(url);
        } else {
          invalid.push(url);
        }
      } catch {
        invalid.push(url);
      }
    });

    setValidUrls(valid);
    setInvalidUrls(invalid);
  };

  // Handle URL input change
  const handleUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setUrls(value);
    parseAndValidateUrls(value);
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (validUrls.length === 0) {
      setNotification({
        open: true,
        message: 'Please enter at least one valid URL',
        severity: 'error'
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Dispatch URL submission to Redux store
      dispatch(submitURLs({
        urls: validUrls,
        submittedBy: backendUser?.user_id || 'current_user',
        metadata: {
          totalUrls: parsedUrls.length,
          validUrls: validUrls.length,
          invalidUrls: invalidUrls
        }
      }));

      setNotification({
        open: true,
        message: `Successfully submitted ${validUrls.length} URL(s) to Application Incharge for review!`,
        severity: 'success'
      });

      // Reset form
      setUrls('');
      setParsedUrls([]);
      setValidUrls([]);
      setInvalidUrls([]);

      // Close modal if it's a modal
      if (isModal && onClose) {
        setTimeout(() => {
          onClose();
        }, 2000);
      }

    } catch (error) {
      setNotification({
        open: true,
        message: 'Failed to submit URLs. Please try again.',
        severity: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle notification close
  const handleNotificationClose = () => {
    setNotification({ ...notification, open: false });
  };

  const formContent = (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3, textAlign: 'center' }}>
        <Typography
          variant="h5"
          sx={{
            fontFamily: "Rotunda Regular, sans-serif",
            color: theme.palette.primary.main,
            fontWeight: 700,
            mb: 1
          }}
        >
          Submit Job URLs
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: 500, mx: 'auto' }}
        >
          Enter job URLs separated by commas. Our Application Incharge will review and process them into the job collection.
        </Typography>
      </Box>

      <StyledTextField
        fullWidth
        multiline
        rows={6}
        value={urls}
        onChange={handleUrlChange}
        placeholder="Enter job URLs separated by commas...&#10;&#10;Example:&#10;https://company1.com/careers/software-engineer,&#10;https://company2.com/jobs/frontend-developer,&#10;https://company3.com/positions/data-analyst"
        variant="outlined"
        sx={{ mb: 3 }}
        helperText={`${parsedUrls.length} URL(s) entered • ${validUrls.length} valid • ${invalidUrls.length} invalid`}
      />

      {/* URL Preview */}
      {parsedUrls.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            URL Preview
          </Typography>
          
          {/* Valid URLs */}
          {validUrls.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'success.main', fontWeight: 600 }}>
                <CheckCircle size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                Valid URLs ({validUrls.length})
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {validUrls.map((url, index) => (
                  <Chip
                    key={index}
                    label={url}
                    size="small"
                    color="success"
                    variant="outlined"
                    icon={<ExternalLink size={14} />}
                    sx={{ maxWidth: 300 }}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Invalid URLs */}
          {invalidUrls.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'error.main', fontWeight: 600 }}>
                <XCircle size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                Invalid URLs ({invalidUrls.length})
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {invalidUrls.map((url, index) => (
                  <Chip
                    key={index}
                    label={url}
                    size="small"
                    color="error"
                    variant="outlined"
                    icon={<AlertCircle size={14} />}
                    sx={{ maxWidth: 300 }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Box>
      )}

      {/* Submit Button */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
        <StyledButton
          variant="contained"
          onClick={handleSubmit}
          disabled={isSubmitting || validUrls.length === 0}
          startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <Send size={20} />}
          sx={{ minWidth: 200 }}
        >
          {isSubmitting ? 'Submitting...' : `Submit ${validUrls.length} URL(s)`}
        </StyledButton>
      </Box>

      {/* Info Alert */}
      <Alert 
        severity="info" 
        sx={{ mt: 3, borderRadius: 2 }}
        icon={<Clock size={20} />}
      >
        <Typography variant="body2">
          <strong>What happens next?</strong><br />
          Your URLs will be sent to the Application Incharge for review. They will analyze each URL, 
          extract job details, and add them to the job collection database. You'll be notified once 
          the processing is complete.
        </Typography>
      </Alert>
    </Box>
  );

  if (isModal) {
    return (
      <Dialog 
        open={true} 
        onClose={onClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Submit Job URLs
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          {formContent}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={onClose} variant="outlined">
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    );
  }

  return (
    <StyledCard>
      <CardContent sx={{ p: 0 }}>
        {formContent}
      </CardContent>

      {/* Notification Snackbar */}
      {notification.open && (
        <Alert
          severity={notification.severity}
          onClose={handleNotificationClose}
          sx={{
            position: 'fixed',
            top: 20,
            right: 20,
            zIndex: 9999,
            minWidth: 300,
            borderRadius: 2
          }}
        >
          {notification.message}
        </Alert>
      )}
    </StyledCard>
  );
};

export default URLSubmissionForm;
