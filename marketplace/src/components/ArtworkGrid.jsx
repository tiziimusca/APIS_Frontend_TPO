import { Grid } from "@mui/material"
import { ArtworkCard } from "./ArtworkCard"

export function ArtworkGrid({ artworks }) {
  return (
    <Grid container spacing={3}>
      {artworks.map((artwork) => (
        <Grid item key={artwork.id} xs={12} sm={6} md={4} lg={3}>
          <ArtworkCard artwork={artwork} />
        </Grid>
      ))}
    </Grid>
  )
}
