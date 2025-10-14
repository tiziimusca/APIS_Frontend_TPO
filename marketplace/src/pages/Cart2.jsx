import React, { useState, useEffect } from 'react';
import {
    Container,
    TextField,
    Typography,
    Grid,
    Box,
    MenuItem,
    RadioGroup,
    FormControlLabel,
    Radio,
    Paper
} from '@mui/material';
import {ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
 
// 🧪 Mock de tarifas por país y tipo de envío
const shippingRates = {
  'United States': { standard: 10.00, express: 20.00 },
  'Canada': { standard: 12.00, express: 22.00 },
  'Brazil': { standard: 15.00, express: 25.00 },
  'Argentina': { standard: 14.00, express: 24.00 },
  'Germany': { standard: 18.00, express: 30.00 },
  'Japan': { standard: 20.00, express: 35.00 }
};
 
const Cart2 = () => {
    const [formData, setFormData] = useState({
        fullName: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        country: '',
        shippingType: 'standard'
    });
    
    const [shippingCost, setShippingCost] = useState(0);
    
    useEffect(() => {
        const countryRates = shippingRates[formData.country];
        if (countryRates) {
        setShippingCost(countryRates[formData.shippingType]);
        } else {
        setShippingCost(0);
        }
    }, [formData.country, formData.shippingType]);
    
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    
    return (
        <ThemeProvider theme={theme}>
            <Paper elevation={3} sx={{ m:1, padding: 3 }}>
            <Container maxWidth="sm">
                <Box sx={{ mb: 2 }}>
                    <Typography variant="h5" gutterBottom>
                        Dirección de envío
                    </Typography>
                    <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <TextField
                        label="Nombre completo"
                        name="fullName"
                        fullWidth
                        value={formData.fullName}
                        onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                        label="Dirección"
                        name="address"
                        fullWidth
                        value={formData.address}
                        onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                        label="Ciudad"
                        name="city"
                        fullWidth
                        value={formData.city}
                        onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                        label="Estado / Provincia"
                        name="state"
                        fullWidth
                        value={formData.state}
                        onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                        label="Zip / Codigo postal"
                        name="zip"
                        fullWidth
                        value={formData.zip}
                        onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                        select
                        label="Pais"
                        name="country"
                        fullWidth
                        value={formData.country}
                        onChange={handleChange}
                        >
                        {Object.keys(shippingRates).map((country) => (
                            <MenuItem key={country} value={country}>
                            {country}
                            </MenuItem>
                        ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12}>
                        <Typography variant="subtitle1" sx={{ mt: 2 }}>
                            Tipo de envío
                        </Typography>
                        <RadioGroup
                        row
                        name="shippingType"
                        value={formData.shippingType}
                        onChange={handleChange}
                        >
                        <FormControlLabel value="standard" control={<Radio />} label="Standard (2-3 semanas)" />
                        <FormControlLabel value="express" control={<Radio />} label="Express (~1 semana)" />
                        </RadioGroup>
                    </Grid>
                    <Grid item xs={12}>
                        <Typography variant="body1" sx={{ mt: 2 }}>
                            Costo de envío: <strong>${shippingCost.toFixed(2)}</strong>
                        </Typography>
                    </Grid>
                    </Grid>
                </Box>
            </Container>
            </Paper>
        </ThemeProvider>
    );
};

export default Cart2;