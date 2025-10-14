import React from 'react';
import {
  Container,
  Avatar,
  Typography,
  Chip,
  Paper,
  Box,
  Grid,
  Card,
  CardContent,
  Rating,
  ImageList,
  ImageListItem,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';  
import { Link } from "react-router-dom";

// 🧪 MOCK DATA SIMULADA
const mockUser = {
  userId: 1,
  name: 'Eleanor',
  surname: 'Vance',
  prophilePhoto: 'https://picsum.photos/200/400',
  email: 'eleanor.vance@artworld.com',
  birthDate: '1980-05-12',
  role: 'ART_CRITIC',
  verification: false
};

const mockInventory = [
  {
    inventoryId: 1,
    userName: 'Eleanor Vance',
    productName: 'Abstract Horizon',
    stock: 5
  },
  {
    inventoryId: 2,
    userName: 'Eleanor Vance',
    productName: 'Nature’s Pulse',
    stock: 3
  },
  {
    inventoryId: 3,
    userName: 'Eleanor Vance',
    productName: 'Color Storm',
    stock: 2
  }
];

const mockComments = [
  {
    commentId: 101,
    description: 'This piece by artist Clara Bennett is a stunning example of abstract expressionism...',
    commentDate: '2025-10-05',
    userName: 'Eleanor Vance',
    publicationId: 501
  },
  {
    commentId: 102,
    description: 'A bold exploration of texture and emotion. The artist’s intent is palpable.',
    commentDate: '2025-09-28',
    userName: 'Eleanor Vance',
    publicationId: 502
  }
];
const mockPublications = [
  {
    publicationId: 501,
    productName: 'Abstract Horizon',
    price: 1200.0,
    state: true,
    discount: 10,
    publicationDate: '2025-09-20',
    publicationType: 'ORIGINAL'
  },
  {
    publicationId: 502,
    productName: 'Nature’s Pulse',
    price: 950.0,
    state: true,
    discount: 0,
    publicationDate: '2025-09-25',
    publicationType: 'PRINT'
  }
];
// Ordenar por fecha descendente
const sortedComments = [...mockComments].sort(
  (a, b) => new Date(b.commentDate) - new Date(a.commentDate)
);

// Separar el más reciente
const latestComment = sortedComments[0];
const otherComments = sortedComments.slice(1);

const getPublicationById = (id) =>
  mockPublications.find((pub) => pub.publicationId === id);

const enrichedComments = mockComments.map((comment) => ({
  ...comment,
  publication: getPublicationById(comment.publicationId)
}));

// 🧩 COMPONENTES
const ProfileHeader = ({ user }) => (
  <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
    <Avatar src={user.prophilePhoto} sx={{ width: 100, height: 100 }} />
    <Typography variant="h5" sx={{ fontWeight: 'bold' }} mt={2}>
      {user.name} {user.surname}
    </Typography>
    <Typography variant="subtitle1">{user.role.replace('_', ' ')}</Typography>
    <Chip
      label={
        mockUser.verification
          ? `${mockUser.role.replace('_', ' ')} ✅ Verificado • ${mockReviews.length}+ Reviews`
          : `${mockUser.role.replace('_', ' ')} ⚠️ No verificado`
      }
      color={mockUser.verification ? 'primary' : 'default'}
      sx={{ mt: 1 }}
    />
  </Box>
);

const SpecialComment = ({ comment }) => (
  <Box mb={4}>
    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
      Comentario Destacado
    </Typography>
    <Paper elevation={2} sx={{ p: 2, mt: 2 }}>
      <Typography variant="body1">{comment.description}</Typography>
      <Typography variant="caption" display="block" mt={1}>
        Por {comment.userName} el {new Date(comment.commentDate).toLocaleDateString()}
      </Typography>
    </Paper>
  </Box>
);

const ValidatedArtworks = ({ inventory }) => (
  <Box mb={4}>
    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
      Obras de Arte Validadas
    </Typography>
    <List>
      {inventory.map((item, index) => (
        <ListItem
          key={item.inventoryId}
          component={Link}
          to={`/artwork/${item.inventoryId}`}
          button
        >
          <ListItemText
            primary={`${index + 1}. ${item.productName}`}
            secondary={`Stock: ${item.stock}`}
          />
        </ListItem>
      ))}
    </List>
  </Box>
);

const HighlightedReviews = ({ comments }) => (
  <Box mb={4}>
    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
      Reseñas Destacadas
    </Typography>
    {comments.map((comment) => (
      <Paper key={comment.commentId} elevation={2} sx={{ p: 2, mt: 2 }}>
        <Typography variant="body1">{comment.description}</Typography>
        <Typography variant="caption" display="block" mt={1}>
          Por {comment.userName} el {new Date(comment.commentDate).toLocaleDateString()}
        </Typography>
        {comment.publication && (
          <>
            <Typography variant="body2" mt={1} component={Link} to={`/publication/${comment.publicationId}`}>
              🖼️ <strong>{comment.publication.productName}</strong> — {comment.publication.publicationType}
            </Typography>
            <Typography variant="body2">
              💰 ${comment.publication.price} {comment.publication.discount > 0 && `(−${comment.publication.discount}%)`}
            </Typography>
            <Typography variant="caption" display="block">
              Publicado el {new Date(comment.publication.publicationDate).toLocaleDateString()}
            </Typography>
          </>
        )}
      </Paper>
    ))}
  </Box>
);

// 🧠 PÁGINA PRINCIPAL
const Profile = () => {
  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
          <ProfileHeader user={mockUser} />
          <SpecialComment comment={latestComment} />
          <ValidatedArtworks inventory={mockInventory} />
          <HighlightedReviews comments={enrichedComments} />
        </Paper>
      </Container>
    </ThemeProvider>
  );
}

export default Profile;
