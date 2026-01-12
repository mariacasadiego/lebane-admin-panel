import { useState } from 'react';
import {
    Drawer,
    Box,
    Typography,
    CircularProgress,
    Alert,
    IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { useDepartmentDetail } from '../../hooks/useDepartmentDetail';
import './DepartmentDrawer.scss';

const DepartmentDrawer = ({ id, open, onClose }) => {
    const { department, loading, error } = useDepartmentDetail(id, open);
    const [imageErrors, setImageErrors] = useState({});

    const handleImageError = (index) => {
        setImageErrors(prev => ({ ...prev, [index]: true }));
    };

    const normalizeUrl = (url) => {
        if (!url || typeof url !== 'string') return null;
        
        if (url.startsWith('http://') || url.startsWith('https://')) {
            if (url.includes('../') || url.includes('..\\')) {
                return null;
            }
            return url;
        }
        
        if (url.includes('../') || url.includes('..\\') || url.match(/^[^/]+\.(jpeg|jpg|png|gif)\/?$/)) {
            return null;
        }
        
        return `https://${url}`;
    };

    const getImageSrc = (url, index) => {
        if (imageErrors[index] || !url) {
            return '/noimage.jpeg';
        }
        const normalized = normalizeUrl(url);
        return normalized || '/noimage.jpeg';
    };

    return (
        <Drawer anchor="right" open={open} onClose={onClose}>
            <Box className="department-drawer">
                {loading && <CircularProgress />}
                {error && <Alert severity="error">Error al cargar los detalles del departamento</Alert>}

                {department && (
                    <>
                        <Box className="department-drawer__header">
                            <Typography variant="h6" className="department-drawer__title">
                                {department.nombre}
                            </Typography>
                            <IconButton
                                onClick={onClose} 
                                className="department-drawer__close-header"
                            >
                                <CloseIcon />
                            </IconButton>
                        </Box>
                        <Typography><strong>Código:</strong> {department.codigo}</Typography>
                        <Typography><strong>Ubicación:</strong> {department.ubicacion}</Typography>

                        <Typography className="department-drawer__subtitle">Imágenes</Typography>
                        {(department.fotos && department.fotos.length > 0) ? (
                            <Box className="department-drawer__carousel">
                                <Slider
                                    dots={true}
                                    infinite={department.fotos.length > 1}
                                    speed={500}
                                    slidesToShow={1}
                                    slidesToScroll={1}
                                    arrows={department.fotos.length > 1}
                                >
                                    {department.fotos.map((url, i) => (
                                        <Box key={i} className="department-drawer__carousel-item">
                                            <Box
                                                component="img"
                                                src={getImageSrc(url, i)}
                                                alt={`Imagen ${i + 1} - ${department.nombre}`}
                                                className="department-drawer__carousel-image"
                                                onError={() => handleImageError(i)}
                                            />
                                        </Box>
                                    ))}
                                </Slider>
                            </Box>
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                No hay imágenes disponibles
                            </Typography>
                        )}
                    </>
                )}
            </Box>
        </Drawer>
    );
};

export default DepartmentDrawer;
