import * as React from 'react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardMedia, Typography, CardActionArea, Box, Chip, Tooltip } from '@mui/material';
import placeholder from '../assets/imagen.jpg';

function CardPubli({ publicationId, productName, image, price = 0, artist, discount = 0 }) {
  const navigate = useNavigate();
  const [imgSrc, setImgSrc] = useState(image || placeholder);

  const { hasDiscount, finalPrice, percentDiscount, safePrice } = useMemo(() => {
    const p = typeof price === 'number' && !Number.isNaN(price) ? price : 0;
    const d = typeof discount === 'number' && !Number.isNaN(discount) ? discount : 0;
    let has = d > 0 && p > 0 && d < p;
    let final = has ? Math.max(0, p - d) : p;
    let percent = has ? Math.round((d / p) * 100) : 0;
    return { hasDiscount: has, finalPrice: final, percentDiscount: percent, safePrice: p };
  }, [price, discount]);

  const currency = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), []);

  const handleClick = () => {
    if (publicationId) navigate(`/publication/${publicationId}`);
  };

  return (
    <Card
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3,
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        overflow: 'hidden',
        transition: 'transform 0.18s, box-shadow 0.18s',
        '&:hover': { transform: 'translateY(-6px)', boxShadow: '0 10px 30px rgba(2,6,23,0.12)' },
      }}
    >
      <CardActionArea
        onClick={handleClick}
        aria-label={productName ? `Ver detalles de ${productName}` : 'Ver detalles de publicación'}
        sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, alignItems: 'stretch', textAlign: 'left', '&:focusVisible': { outline: '3px solid rgba(16, 78, 141, 0.16)', outlineOffset: 2 } }}
      >
        <Box sx={{ position: 'relative', width: '100%' }}>
          {/* Badge de descuento */}
          {hasDiscount ? (
            <Chip
              label={`${percentDiscount}% OFF`}
              color="secondary"
              size="small"
              sx={{ position: 'absolute', top: 10, left: 10, zIndex: 4, fontWeight: 700 }}
            />
          ) : null}

          <CardMedia
            component="img"
            src={imgSrc}
            loading="lazy"
            alt={(productName) || 'Imagen de publicación'}
            onError={() => setImgSrc(placeholder)}
            sx={{ width: '100%', height: { xs: 160, sm: 220, md: 300, lg: 290, xl: 380 }, objectFit: 'cover', objectPosition: 'center' }}
          />

          {/* Overlay con gradiente y título, para dar protagonismo a la imagen */}
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 3,
              p: 2,
              background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 100%)',
              display: 'flex',
              alignItems: 'flex-end',
            }}
          >
            <Tooltip title={(productName) || ''} placement="top">
              <Typography
                variant="subtitle1"
                component="div"
                sx={{ color: '#fff', fontWeight: 800, fontSize: '0.95rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
              >
                {(productName) || 'Sin título'}
              </Typography>
            </Tooltip>
          </Box>

        </Box>

        <CardContent sx={{ p: 1.5, pt: 2, flexGrow: 0 }}>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem', mb: 0.5 }}>
            {artist || 'Desconocido'}
          </Typography>

          <Box sx={{ mt: 0.5, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="h6" color="text.primary" sx={{ fontWeight: 800 }}>
              {currency.format(finalPrice)}
            </Typography>

            {hasDiscount ? (
              <Typography variant="body2" sx={{ textDecoration: 'line-through', color: 'text.secondary', ml: 1 }}>
                {currency.format(safePrice)}
              </Typography>
            ) : null}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export default React.memo(CardPubli);