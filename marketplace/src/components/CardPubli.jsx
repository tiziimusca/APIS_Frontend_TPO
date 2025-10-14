import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import CardActionArea from '@mui/material/CardActionArea';
import CardActions from '@mui/material/CardActions';
import theme from '../themes/theme';


/*export default function Card({ children, className = "", ...props }) {
  return (
    <div className={`rounded-lg border border-border bg-card text-card-foreground shadow-sm ${className}`} {...props}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className = "", ...props }) {
  return (
    <div className={`flex flex-col space-y-1.5 p-6 ${className}`} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className = "", ...props }) {
  return (
    <h3 className={`font-serif text-2xl font-semibold leading-none tracking-tight ${className}`} {...props}>
      {children}
    </h3>
  )
}

export function CardContent({ children, className = "", ...props }) {
  return (
    <div className={`p-6 pt-0 ${className}`} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className = "", ...props }) {
  return (
    <div className={`flex items-center p-6 pt-0 ${className}`} {...props}>
      {children}
    </div>
  )
}*/

export default function CardPubli({ id, title, artist, image, price }) {
  const navigate = useNavigate();
  const handleClick = () => {
    if (id !== undefined && id !== null) {
      navigate(`/publication/${id}`);
    }
  };
  return (
    <Card
      sx={{
        width: '100%', 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column', 

        borderRadius: 3,
        boxShadow: 4,
        overflow: "hidden",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "scale(1.03)",
          boxShadow: 6,
        },
      }}
      onClick={handleClick}
    >
      <CardActionArea sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <CardMedia
          component="img"
          image={image}
          alt={title}
          sx={{
            aspectRatio: '4 / 3',
            objectFit: 'cover',
            border: '6px solid #f8f8f8', // color del marco
            boxShadow: 'inset 0 0 8px rgba(0,0,0,0.15)', // efecto profundidad
          }}
        />
        <CardContent sx={{ p: 0.4, textAlign: "center", flexGrow: 1 }}>
          <Typography variant="subtitle1"
            sx={{ fontWeight: 600, fontSize: "0.9rem" }}>
            {title}
          </Typography>
          <Typography variant="body2"
            sx={{ color: "text.secondary", fontSize: "0.75rem" }}>
            {artist}
          </Typography>
          <Typography variant="body2"
            sx={{
              color: "text.primary",
              fontWeight: "bold",
              fontSize: "0.8rem",
            }}>
            ${price}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}



