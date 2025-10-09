import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Box, CircularProgress, Typography } from '@mui/material';
import { Outlet } from 'react-router';
import { Provider, useSelector } from 'react-redux';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import theme from './assets/themes/theme';
import store from './firstStepStore/firstStepStore';

const queryClient = new QueryClient();

// App content component that can access Redux state
const AppContent = (): JSX.Element => {
  const isLoggingOut = useSelector((state: any) => state.userInformation?.isLoggingOut);
  
  console.log('🎨 App.tsx: App component rendering...');
  console.log('🎨 App.tsx: Theme loaded:', !!theme);
  console.log('🎨 App.tsx: Store loaded:', !!store);
  console.log('🎨 App.tsx: QueryClient loaded:', !!queryClient);
  console.log('🎨 App.tsx: Is logging out:', isLoggingOut);
  console.log('🎨 App.tsx: Current path:', window.location.pathname);

  // Show global loader during logout
  if (isLoggingOut) {
    console.log('🎨 App.tsx: Showing global logout loader');
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
          gap: 3,
        }}
      >
        <CircularProgress 
          size={60} 
          thickness={4}
          sx={{ 
            color: theme.palette.primary.main,
            mb: 1
          }} 
        />
        <Typography 
          variant="h4" 
          color="text.secondary"
          sx={{ 
            textAlign: 'center',
            fontWeight: 600,
            maxWidth: '500px',
            mb: 1
          }}
        >
          Signing out...
        </Typography>
        <Typography 
          variant="h6" 
          color="text.disabled"
          sx={{ 
            textAlign: 'center',
            maxWidth: '600px',
            fontWeight: 400
          }}
        >
          Please wait while we sign you out...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: theme.palette.background.default,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Outlet />
    </Box>
  );
};

function App(): JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <CssBaseline />
            <AppContent />
            <ToastContainer />
          </LocalizationProvider>
        </ThemeProvider>
      </Provider>
    </QueryClientProvider>
  );
}

export default App;
