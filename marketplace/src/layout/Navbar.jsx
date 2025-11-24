import React, { useState } from "react"
import { Link as RouterLink } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { AppBar, Toolbar, Typography, Button, Badge, Box, Container, Menu, MenuItem } from "@mui/material"
import { ShoppingCart as ShoppingCartIcon, Person as PersonIcon } from "@mui/icons-material"
import { jwtDecode } from "jwt-decode"
import { useSelector } from "react-redux"
import { selectCartItems } from "../redux/cartSlice"
import logo from "../assets/logo.webp"

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const cartItems = useSelector(selectCartItems)
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0)

  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)

  // Decodifica JWT para rol y imagen
  const getUserData = () => {
    if (!user?.access_token) return { role: null, profilePhoto: null }
    try {
      const payload = jwtDecode(user.access_token)
      return {
        role: payload.role || null,
        profilePhoto: user.prophilePhoto || user.image || null
      }
    } catch (error) {
      console.error('Error al decodificar token:', error)
      return { role: null, profilePhoto: null }
    }
  }

  const { role: userRole, profilePhoto } = getUserData()

  const handleProfileClick = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleMenuClose = () => {
    setAnchorEl(null)
  }
  const handleLogout = () => {
    logout()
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
                  color: "primary",
                  whiteSpace: 'nowrap',
                  fontSize: { xs: '1.4rem', sm: '1.7rem', md: '2rem' }
                }}
              >
                Artic
              </Typography>
            </Box>

          {/* Centro: Rutas principales */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: { xs: 1, sm: 2, md: 4 },
              flexWrap: 'wrap'
            }}
          >
            <Button component={RouterLink} to="/marketplace" color="inherit" sx={{ fontWeight: 500 }}>
              Marketplace
            </Button>
            <Button component={RouterLink} to="/gallery" color="inherit" sx={{ fontWeight: 500 }}>
              Gallery
            </Button>
            {/* Opciones según rol */}
            {(!isAuthenticated || userRole === 'CRITIC') && (
              <Button component={RouterLink} to="/authors" color="inherit" sx={{ fontWeight: 500 }}>
                Autores
              </Button>
            )}
            {isAuthenticated && userRole === 'USER' && (
              <>
                <Button component={RouterLink} to="/authors" color="inherit" sx={{ fontWeight: 500 }}>
                  Autores
                </Button>
                <Button component={RouterLink} to="/favorites" color="inherit" sx={{ fontWeight: 500 }}>
                  Favoritos
                </Button>
                <Button component={RouterLink} to="/record" color="inherit" sx={{ fontWeight: 500 }}>
                  Historial
                </Button>
                <Button component={RouterLink} to="/inventory" color="inherit" sx={{ fontWeight: 500 }}>
                  Inventario
                </Button>
              </>
            )}
            {isAuthenticated && userRole === 'ADMIN' && (
              <>
                <Button component={RouterLink} to="/authors" color="inherit" sx={{ fontWeight: 500 }}>
                  Autores
                </Button>
                <Button component={RouterLink} to="/dashboard" color="inherit" sx={{ fontWeight: 500 }}>
                  Dashboard
                </Button>
              </>
            )}
          </Box>

          {/* Derecha: Login o cosas de usuario autenticado */}
          <Box sx={{ display: 'flex', alignItems: 'center', flex: '0 0 auto', gap: 2 }}>
            {isAuthenticated ? (
              <>
                {userRole === 'USER' && (
                  <Button
                    component={RouterLink}
                    to="/cart"
                    color="inherit"
                    sx={{ minWidth: 0, p: 1 }}
                  >
                    <Badge badgeContent={cartCount} color="primary">
                      <ShoppingCartIcon />
                    </Badge>
                  </Button>
                )}
                <Button
                  color="inherit"
                  sx={{ minWidth: 0, p: 0, borderRadius: '50%' }}
                  onClick={handleProfileClick}
                >
                  <Box
                    component="img"
                    src={profilePhoto}
                    alt="profile"
                    sx={{ 
                      width: 36, 
                      height: 36, 
                      borderRadius: '50%', 
                      objectFit: 'cover', 
                      border: '2px solid',
                      borderColor: 'primary.main'
                    }}
                  />
                </Button>
                <Menu
                  anchorEl={anchorEl}
                  open={open}
                  onClose={handleMenuClose}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                  {userRole === 'USER' && (
                    <>
                      <MenuItem component={RouterLink} to="/profile" onClick={handleMenuClose}>
                        Mi perfil
                      </MenuItem>
                      <MenuItem component={RouterLink} to="/my-publications" onClick={handleMenuClose}>
                        Mis publicaciones
                      </MenuItem>
                    </>
                  )}
                  <MenuItem onClick={handleLogout}>Logout</MenuItem>
                </Menu>
              </>
            ) : (
              <Button
                component={RouterLink}
                to="/login"
                color="inherit"
                sx={{ fontWeight: 500 }}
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
