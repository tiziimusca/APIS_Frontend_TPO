import { useState, useEffect } from "react"
import { useParams, Link } from "react-router-dom"
import { artistService } from "../services/api"
import { formatPrice } from "../utils/format"
import LoadingSpinner from "../components/LoadingSpinner"
import Card, { CardContent, CardFooter } from "../components/Card"
import Button from "../components/Button"

export default function ArtistProfilePage() {
  const { id } = useParams()
  const [artist, setArtist] = useState(null)
  const [artworks, setArtworks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadArtistData()
  }, [id])

  const loadArtistData = async () => {
    try {
      setLoading(true)
      const [artistData, artworksData] = await Promise.all([artistService.getById(id), artistService.getArtworks(id)])
      setArtist(artistData)
      setArtworks(artworksData)
    } catch (err) {
      setError("Failed to load artist profile")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !artist) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="rounded-md bg-destructive/10 p-4 text-destructive">{error || "Artist not found"}</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Artist Header */}
      <div className="mb-12 flex flex-col items-center text-center md:flex-row md:text-left md:items-start gap-8">
        <div className="h-32 w-32 overflow-hidden rounded-full bg-muted">
          <img
            src={artist.profileImage || `/placeholder.svg?height=200&width=200&query=${artist.name}`}
            alt={artist.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex-1">
          <h1 className="font-serif text-4xl font-bold mb-2">{artist.name}</h1>
          <p className="text-muted-foreground mb-4">{artist.location}</p>
          <p className="text-foreground leading-relaxed max-w-2xl">{artist.bio || "No bio available."}</p>
        </div>
      </div>

      {/* Artworks */}
      <div className="mb-8">
        <h2 className="font-serif text-3xl font-bold mb-6">Artworks</h2>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {artworks.map((artwork) => (
          <Card key={artwork.id} className="overflow-hidden transition-shadow hover:shadow-lg">
            <Link to={`/artwork/${artwork.id}`}>
              <div className="aspect-square overflow-hidden bg-muted">
                <img
                  src={artwork.imageUrl || `/placeholder.svg?height=400&width=400&query=${artwork.title}`}
                  alt={artwork.title}
                  className="h-full w-full object-cover transition-transform hover:scale-105"
                />
              </div>
            </Link>
            <CardContent className="p-4">
              <Link to={`/artwork/${artwork.id}`}>
                <h3 className="font-serif text-lg font-semibold mb-1 hover:text-primary transition-colors">
                  {artwork.title}
                </h3>
              </Link>
              <p className="mt-2 font-semibold text-primary">{formatPrice(artwork.price)}</p>
            </CardContent>
            <CardFooter className="p-4 pt-0">
              <Link to={`/artwork/${artwork.id}`} className="w-full">
                <Button className="w-full" size="sm">
                  View Details
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      {artworks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No artworks available</p>
        </div>
      )}
    </div>
  )
}
