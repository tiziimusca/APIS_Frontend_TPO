import { useState, useEffect } from "react"
import { Container, Typography, Box, Alert } from "@mui/material"
import { ArtworkGrid } from "../components/ArtworkGrid"
import { LoadingSpinner } from "../components/LoadingSpinner"
import { Providers } from "../components/Providers"
import { artworkService } from "../services/api"
import { MainLayout } from "../layout/Mainlayout"

export default function MarketplacePage() {
  const [artworks, setArtworks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    loadArtworks()
  }, [])

  const loadArtworks = async () => {
    try {
      setLoading(true)
      const data = await artworkService.getAll()
      setArtworks(data)
    } catch (err) {
      setError("Failed to load artworks. Please try again later.")
      console.error("Error loading artworks:", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Providers>
      <MainLayout>
        <Box sx={{ bgcolor: "background.default", py: 6 }}>
          <Container maxWidth="lg">
            <Typography
              variant="h3"
              component="h1"
              gutterBottom
              sx={{
                fontFamily: "var(--font-playfair)",
                fontWeight: 600,
                mb: 1,
                textAlign: "center",
              }}
            >
              Discover Unique Artworks
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mb: 4, textAlign: "center", maxWidth: 600, mx: "auto" }}
            >
              Explore our curated collection of original artworks from talented artists around the world
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            {loading ? <LoadingSpinner /> : <ArtworkGrid artworks={artworks} />}

            {!loading && artworks.length === 0 && !error && (
              <Box sx={{ textAlign: "center", py: 8 }}>
                <Typography variant="h6" color="text.secondary">
                  No artworks available at the moment
                </Typography>
              </Box>
            )}
          </Container>
        </Box>
      </MainLayout>
    </Providers>
  )
}
