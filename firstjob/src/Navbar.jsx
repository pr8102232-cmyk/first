import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import MenuIcon from '@mui/icons-material/Menu';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { Avatar, Menu, MenuItem,  } from "@mui/material";// 👈 added Avatar import

interface Props {
  window?: () => Window;
}

const drawerWidth = 240;
const navItems = ['Home Page','Profile Page', 'Jobs', 'Resume', 'Cover Letter', 'Interview Prep'];

export default function Navbar(props: Props) {
    const [anchorEl, setAnchorEl] = React.useState(null);
    const open = Boolean(anchorEl);
  
    const handleClick = (event) => {
      setAnchorEl(event.currentTarget);
    };
  
    const handleClose = () => {
      setAnchorEl(null);
    };
  
    const handleSignOut = () => {
      // 👉 Your sign-out logic here
      console.log("Signed out");
      handleClose();
    };
  const { window } = props;
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen((prevState) => !prevState);
  };

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center' }}>
      <Typography variant="h4" sx={{ my: 2 }}>
        FirstStep
      </Typography>
      <Divider />
      <List>
        {navItems.map((item) => (
          <ListItem key={item} disablePadding>
            <ListItemButton sx={{ textAlign: 'center' }}>
              <ListItemText
                primary={item}
                primaryTypographyProps={{ style: { textTransform: 'none' } }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  const container = window !== undefined ? () => window().document.body : undefined;
  
  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        component="nav"
        sx={{
          backgroundColor: '#F7FBFC',
          color: '#F7FBFC',
          zIndex: 1100,
          minHeight: 100,
          fontFamily: 'Inter, sans-serif',
        }}
      >

        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          {/* Logo / Title */}
<Typography
  variant="h4"
  component="div"
  sx={{
    fontFamily: "Rotunda Regular, sans-serif",
    fontWeight: 700,
    color: "#023345",
    flexGrow: 1,
    display: { xs: "none", sm: "block" },
    ml: 6, // 👈 shifts it slightly to the right
    mt: 3,
  }}
>
  FirstStep
</Typography>


          {/* Nav Items + Avatar */}
         <Box sx={{ display: "flex", gap: 3, alignItems: "center" }}>
  {navItems.map((item) => (
    <Button
      key={item}
      sx={{
        fontFamily: "Rotunda Regular, sans-serif",
        color: "#023345",
        fontWeight: 500,
        fontSize: "1.1rem",
        mt: 3,
        textTransform: "none",
        letterSpacing: "0.5px",
        px: 2,
        borderRadius: "12px",
        position: "relative", // 👈 needed for ::after
        transition: "all 0.3s ease",
        "&::after": {
          content: '""',
          position: "absolute",
          width: 0,
          height: "2px",
          left: 0,
          bottom: 0,
          bgcolor: "#023345",
          transition: "width 0.3s ease",
          borderRadius: "2px",
        },
        "&:hover::after": {
          width: "100%", // underline expands fully
        },
        "&:hover": {
          backgroundColor: "rgba(2, 51, 69, 0.08)",
          color: "#011d29",
          transform: "translateY(-1px)",
        },
      }}
    >
      {item}
    </Button>
  ))}

  {/* Avatar on right side */}
  <Avatar
    alt="User Avatar"
    src="/images/avatar.jpg"
    sx={{
      width: 44,
      height: 44,
      mt: 3,
      cursor: "pointer",
      border: "2px solid #023345",
      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
      transition: "all 0.3s ease",
      "&:hover": {
        transform: "scale(1.05)",
        boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
      },
    }}
    onClick={handleClick}
  />



      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          elevation: 3,
          sx: { borderRadius: "12px", minWidth: 180 },
        }}
      >
        {/* Email display (non-clickable) */}
        <MenuItem disabled sx={{ py: 1.5, px: 2 }}>
  <Typography
    variant="body2"
    sx={{
      fontWeight: 600,
      color: '#023345', 
      fontSize: "0.9rem",
    }}
  >
    yourname@email.com
  </Typography>
</MenuItem>

<Divider sx={{ my: 1 }} />

{/* Sign out button */}
<MenuItem
  onClick={handleSignOut}
  sx={{
    py: 1.2,
    px: 2,
    borderRadius: 1,
    "&:hover": {
      backgroundColor: "#f5f5f5",
    },
  }}
>
  <Typography
    variant="body2"
    sx={{
      fontWeight: 600,
      color: "#d32f2f", // red tone for logout
      display: "flex",
      alignItems: "center",
      gap: 1,
    }}
  >
    🚪 Sign Out
  </Typography>
</MenuItem>

      </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Drawer for mobile */}
      <nav>
        <Drawer
          container={container}
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
      </nav>

      <Box component="main" sx={{ p: 3 }}>
        <Toolbar />
      </Box>
    </Box>
  );
}
