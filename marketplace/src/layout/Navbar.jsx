import { Link as RouterLink } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { useCart } from "../contexts/CartContext"
import { AppBar, Toolbar, Typography, Button, Badge, Box, Container } from "@mui/material"
import { ShoppingCart as ShoppingCartIcon, Person as PersonIcon } from "@mui/icons-material"
import logo from "../assets/logo.png"

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const { cart } = useCart()

  return (
    <AppBar position="sticky" color="default" elevation={1} sx={{ bgcolor: "background.paper" }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ justifyContent: "space-between" }}>
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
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
              }}
            >
              ArtMarket
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Button component={RouterLink} to="/marketplace" color="inherit" sx={{ fontWeight: 500 }}>
              Marketplace
            </Button>

            {isAuthenticated ? (
              <>
                <Button
                  component={RouterLink}
                  to="/cart"
                  color="inherit"
                  startIcon={
                    <Badge badgeContent={cart.itemCount} color="primary">
                      <ShoppingCartIcon />
                    </Badge>
                  }
                  sx={{ fontWeight: 500 }}
                >
                  Cart
                </Button>
                <Button
                  component={RouterLink}
                  to="/profile"
                  color="inherit"
                  startIcon={<PersonIcon />}
                  sx={{ fontWeight: 500 }}
                >
                  Profile
                </Button>
                <Button onClick={logout} variant="outlined" color="primary" sx={{ fontWeight: 500 }}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button component={RouterLink} to="/login" color="inherit" sx={{ fontWeight: 500 }}>
                  Login
                </Button>
                <Button
                  component={RouterLink}
                  to="/register"
                  variant="contained"
                  color="primary"
                  sx={{ fontWeight: 500 }}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  )
}
