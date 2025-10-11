import React, { useState } from "react"
import { Link as RouterLink } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { useCart } from "../contexts/CartContext"
import { AppBar, Toolbar, Typography, Button, Badge, Box, Container, Menu, MenuItem } from "@mui/material"
import { ShoppingCart as ShoppingCartIcon, Person as PersonIcon } from "@mui/icons-material"
import logo from "../assets/logo.png"

export default function Navbar() {
  // Simulación de login
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const { isAuthenticated, user, logout } = useAuth()
  const { cart } = useCart()
  // Imagen de perfil por defecto
  // const profileImg = require("../assets/imagen.jpg")

  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)

  const handleProfileClick = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleMenuClose = () => {
    setAnchorEl(null)
  }
  const handleLogout = () => {
    setIsLoggedIn(false)
    if (logout) logout()
    handleMenuClose()
  }

  return (
    <AppBar position="sticky" color="default" elevation={1} sx={{ bgcolor: "background.paper" }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: 64, display: 'flex', justifyContent: 'space-between' }}>
          {/* Izquierda: Logo y nombre */}
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
              flex: '0 0 auto',
            }}
          >
            <Box
              component="img"
              src={logo}
              alt="ArtMarket logo"
              sx={{ height: 40, mr: 1 }}
            />
            <Typography
              variant="h6"
              sx={{
                fontFamily: '"Playfair Display", serif',
                fontWeight: 700,
                color: "primary.main",
                whiteSpace: 'nowrap',
              }}
            >
              ArtMarket
            </Typography>
          </Box>

          {/* Centro: Marketplace y Gallery */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: { xs: 1, sm: 2, md: 4 },
            }}
          >
            <Button component={RouterLink} to="/" color="inherit" sx={{ fontWeight: 500 }}>
              Marketplace
            </Button>
            <Button component={RouterLink} to="/gallery" color="inherit" sx={{ fontWeight: 500 }}>
              Gallery
            </Button>
            {isLoggedIn && (
              <>
                <Button component={RouterLink} to="/favorites" color="inherit" sx={{ fontWeight: 500 }}>
                  Favoritos
                </Button>
                <Button component={RouterLink} to="/inventory" color="inherit" sx={{ fontWeight: 500 }}>
                  Inventario
                </Button>
              </>
            )}
          </Box>

          {/* Derecha: Login o iconos de usuario autenticado */}
          <Box sx={{ display: 'flex', alignItems: 'center', flex: '0 0 auto', gap: 2 }}>
            {isLoggedIn ? (
              <>
                <Button
                  component={RouterLink}
                  to="/cart"
                  color="inherit"
                  sx={{ minWidth: 0, p: 1 }}
                >
                  <Badge badgeContent={cart?.itemCount || 0} color="primary">
                    <ShoppingCartIcon />
                  </Badge>
                </Button>
                <Button
                  color="inherit"
                  sx={{ minWidth: 0, p: 0, borderRadius: '50%' }}
                  onClick={handleProfileClick}
                >
                  <Box
                    component="img"
                    src={logo}
                    alt="profile"
                    sx={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', border: '2px solid #1976d2' }}
                  />
                </Button>
                <Menu
                  anchorEl={anchorEl}
                  open={open}
                  onClose={handleMenuClose}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                  <MenuItem component={RouterLink} to="/profile" onClick={handleMenuClose}>
                    Mi perfil
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>Logout</MenuItem>
                </Menu>
              </>
            ) : (
              <Button
                color="inherit"
                sx={{ fontWeight: 500 }}
                onClick={() => setIsLoggedIn(true)}
              >
                Login
              </Button>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  )
}
