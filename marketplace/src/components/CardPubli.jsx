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
    const rawPercent = typeof discount === 'number' && !Number.isNaN(discount) ? discount : 0;
    let percent = rawPercent;
    // sanitize percent into sensible range and common formats
    if (percent < 0) percent = 0;
    // treat small fractions (0 < x < 1) as e.g. 0.1 -> 10%
    if (percent > 0 && percent < 1) percent = Math.round(percent * 100);
    if (percent > 100) percent = 100;
    const has = percent >= 1 && p > 0;
    const discountAmount = has ? (p * percent / 100) : 0;
    const final = has ? Math.max(0, p - discountAmount) : p;
    return { hasDiscount: has, finalPrice: final, percentDiscount: Math.round(percent), safePrice: p };
  }, [price, discount]);

  const currency = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), []);

  const handleClick = () => {
    if (publicationId) navigate(`/publication/${publicationId}`);
  };

  return (
    <Card
      sx={{
        width: '100%',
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
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          alignItems: 'stretch',
          textAlign: 'left',
          '&:focusVisible': { outline: '3px solid rgba(16, 78, 141, 0.16)', outlineOffset: 2 },
          '&:hover img': {
            transform: 'scale(1.04)',
            willChange: 'transform',
          },
        }}
      >
        <Box sx={{ position: 'relative', width: '100%' }}>
          {/* descuento */}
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
            sx={{
              width: '100%',
              aspectRatio: '4 / 3',
              objectFit: 'cover',
              objectPosition: 'center',
              maxHeight: 340,
              transition: 'transform 350ms ease',
            }}
          />

        </Box>
        <CardContent sx={{ p: 1.5, pt: 2, flexGrow: 0 }}>
          <Typography gutterBottom variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>{(productName) || 'Sin título'}</Typography>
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