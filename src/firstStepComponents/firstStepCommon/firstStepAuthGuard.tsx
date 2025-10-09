import { useAuth0 } from "@auth0/auth0-react";
import { useLocation } from "react-router";

const FirstStepAuthGuard = ({ Component }: { Component: React.ComponentType }) => {
  const { isAuthenticated, loginWithRedirect, isLoading } = useAuth0();
  const location = useLocation();

  if (isLoading) {
    return null; // Let DashboardLayout handle loading
  }

  if (!isAuthenticated) {
    loginWithRedirect({ appState: { returnTo: location.pathname } });
    return null; // Prevent rendering before redirect
  }

  return <Component />;
};

export default FirstStepAuthGuard;
