import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { Auth0Provider } from '@auth0/auth0-react';
import { CircularProgress, Box, Typography, Fade } from '@mui/material';
import { FIRSTSTEP_ROUTER } from './firstStepComponents/firstStep/firstStepHelpers';
import './index.css';

// App initialization
console.log('Starting app...');
console.log('Environment:', {
  NODE_ENV: import.meta.env.NODE_ENV,
  DEV: import.meta.env.DEV,
  PROD: import.meta.env.PROD,
  BASE_URL: import.meta.env.BASE_URL,
  MODE: import.meta.env.MODE
});

// Check imports
console.log(' Checking imports...');
console.log(' React:', typeof React !== 'undefined');
console.log(' createRoot:', typeof createRoot !== 'undefined');
console.log(' RouterProvider:', typeof RouterProvider !== 'undefined');
console.log(' Auth0Provider:', typeof Auth0Provider !== 'undefined');
console.log(' FIRSTSTEP_ROUTER:', typeof FIRSTSTEP_ROUTER !== 'undefined');

// Get root element
const rootElement = document.getElementById('root');
console.log(' Root element found:', !!rootElement);

if (!rootElement) {
  console.error(' main.tsx: Root element not found!');
  throw new Error('Root element not found');
}

// Router config
console.log(' Router:', FIRSTSTEP_ROUTER);

try {
  console.log(' Creating React root...');
  const root = createRoot(rootElement);
  
  // Get Auth0 config from environment variables
  const auth0Domain = import.meta.env.VITE_AUTH0_DOMAIN;
  const auth0ClientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
  const auth0CallbackUrl = import.meta.env.VITE_AUTH0_CALLBACK_URL;
  const auth0Audience = import.meta.env.VITE_AUTH0_AUDIENCE;

  if (!auth0Domain || !auth0ClientId || !auth0CallbackUrl) {
    throw new Error('Missing required Auth0 environment variables. Please check your .env-cmdrc.json file.');
  }

  console.log(' Auth0 config:', {
    domain: auth0Domain,
    clientId: auth0ClientId,
    redirectUri: auth0CallbackUrl,
    audience: auth0Audience
  });
  
  console.log(' Rendering app...');
  
  // Show loading screen first
  console.log(' Showing loading screen...');
  try {
    root.render(
      <Fade in={true} timeout={800}>
        <Box
          sx={{
            minHeight: '100vh',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
            gap: 3,
            p: 4,
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 99999
          }}
        >
          <CircularProgress 
            size={60} 
            thickness={4}
            sx={{ 
              color: '#023345',
              mb: 1
            }} 
          />
          <Typography 
            variant="h4" 
            sx={{ 
              textAlign: 'center',
              fontWeight: 600,
              maxWidth: '500px',
              mb: 1,
              color: '#1e293b'
            }}
          >
            Initializing FirstStep...
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              textAlign: 'center',
              maxWidth: '600px',
              fontWeight: 400,
              color: '#6b7280'
            }}
          >
            Please wait while we set up your experience...
          </Typography>
          <Box sx={{
            mt: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            color: '#023345',
            opacity: 0.7
          }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              FirstStep
            </Typography>
          </Box>
        </Box>
      </Fade>
    );
    console.log(' Loading screen rendered');
    
    // Render full app
    setTimeout(() => {
      console.log(' Rendering full app...');
      root.render(
        <StrictMode>
          <Auth0Provider
            domain={auth0Domain}
            clientId={auth0ClientId}
            authorizationParams={{
              redirect_uri: auth0CallbackUrl,
              audience: auth0Audience,
            }}
            useRefreshTokens={true}
            cacheLocation="localstorage"
            onRedirectCallback={(appState) => {
              console.log(' Auth0: Redirect callback triggered', appState);
              // Clear any error state on successful redirect
              window.history.replaceState({}, document.title, window.location.pathname);
            }}
          >
              <RouterProvider router={FIRSTSTEP_ROUTER} />
          </Auth0Provider>
        </StrictMode>
      );
      console.log(' Full app rendered');
    }, 100);
  } catch (renderError) {
    console.error(' Render error:', renderError);
    throw renderError;
  }
  
  console.log(' App rendered successfully!');
} catch (error) {
  console.error(' App init error:', error);
  
  // Show error in DOM
  if (rootElement) {
    rootElement.innerHTML = `
      <div style="
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        height: 100vh;
        font-family: Arial, sans-serif;
        background: #f8fafc;
        color: #1e293b;
        text-align: center;
        padding: 20px;
      ">
        <h1 style="color: #dc2626; margin-bottom: 20px;">Application Error</h1>
        <p style="margin-bottom: 10px;">Failed to initialize the application.</p>
        <p style="margin-bottom: 20px; font-family: monospace; background: #fff; padding: 10px; border-radius: 4px; border: 1px solid #e5e7eb;">
          ${error instanceof Error ? error.message : String(error)}
        </p>
        <p style="color: #6b7280;">Check the browser console for more details.</p>
      </div>
    `;
  }
}
