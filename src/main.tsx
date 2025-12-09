import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { Auth0Provider } from '@auth0/auth0-react';
import { CircularProgress, Box, Typography, Fade } from '@mui/material';
import { FIRSTSTEP_ROUTER } from './firstStepComponents/firstStep/firstStepHelpers';
import './index.css';

// App initialization

// Check imports

// Set default zoom to 80% to prevent layout breaking on different monitors
if (document.body) {
  document.body.style.zoom = '0.8';
} else {
  document.addEventListener('DOMContentLoaded', function() {
    document.body.style.zoom = '0.8';
  });
}

// Get root element
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

// Router config

try {
  const root = createRoot(rootElement);
  
  // Get Auth0 config from environment variables
  const auth0Domain = import.meta.env.VITE_AUTH0_DOMAIN;
  const auth0ClientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
  const auth0CallbackUrl = import.meta.env.VITE_AUTH0_CALLBACK_URL;
  const auth0Audience = import.meta.env.VITE_AUTH0_AUDIENCE;

  if (!auth0Domain || !auth0ClientId || !auth0CallbackUrl) {
    throw new Error('Missing required Auth0 environment variables. Please check your .env-cmdrc.json file.');
  }

  // Show loading screen first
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
    
    // Render full app
    setTimeout(() => {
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
              // Clear any error state on successful redirect
              window.history.replaceState({}, document.title, window.location.pathname);
            }}
          >
              <RouterProvider router={FIRSTSTEP_ROUTER} />
          </Auth0Provider>
        </StrictMode>
      );
    }, 100);
  } catch (renderError) {
    throw renderError;
  }
  
} catch (error) {
  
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