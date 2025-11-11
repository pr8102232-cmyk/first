import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { Auth0Provider } from '@auth0/auth0-react';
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
  
  console.log(' Auth0 config:', {
    domain: "dev-app0lbs2pjcoxxuv.us.auth0.com",
    clientId: "Jmsqt345CZHEllR2T7BblTti6fZHmVBr",
    redirectUri: "https://firststep-frontend.onrender.com"
  });
  
  console.log(' Rendering app...');
  
  // Test render first
  console.log(' Testing render...');
  try {
    root.render(<div>Test render working!</div>);
    console.log(' Test render OK');
    
    // Render full app
    setTimeout(() => {
      console.log(' Rendering full app...');
      root.render(
        <StrictMode>
          <Auth0Provider
            domain="dev-88if81s7lx6zami7.us.auth0.com"
            clientId="2Kx267zGdxUqQ81so4hNw45qdAFWi2Da"
            authorizationParams={{
              redirect_uri: "https://firststep-frontend.onrender.com",
            }}
            onRedirectCallback={(appState) => {
              console.log(' Auth0: Redirect callback triggered', appState);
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


