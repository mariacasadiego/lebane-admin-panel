import { useForm, useFieldArray } from 'react-hook-form';
import { useState, useEffect, useCallback } from 'react';
import { createDepartment } from '../../api/departments';
import {
    TextField,
    Button,
    Box,
    Typography,
    Alert,
    IconButton,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import './DepartmentForm.scss';

const DepartmentForm = ({ onSuccess }) => {
    const [submitError, setSubmitError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            name: '',
            code: '',
            location: '',
            images: [''],
        },
    });

    const validateUrl = (value) => {
        if (!value) return true;
        return true;
    };

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'images',
    });

    useEffect(() => {
        if (fields.length === 0) {
            append('', { shouldFocus: false });
        }
    }, [fields.length, append]);

    const handleAddImage = useCallback(() => {
        append('', { shouldFocus: false });
    }, [append]);

    const onSubmit = async (data) => {
        setSubmitError('');
        setSubmitting(true);

        try {
            const department = {
                nombre: data.name,
                codigo: data.code,
                ubicacion: data.location,
            };

            const images = data.images.filter(Boolean);
            
            if (images.length > 5) {
                setSubmitError('Máximo 5 imágenes permitidas');
                setSubmitting(false);
                return;
            }

            const createdDepartment = await createDepartment(department, images);
            
            reset({
                name: '',
                code: '',
                location: '',
                images: [''],
            });
            
            let departmentId = null;
            if (createdDepartment) {
                departmentId = createdDepartment.id || 
                               createdDepartment.data?.id || 
                               createdDepartment.departamento?.id ||
                               (typeof createdDepartment === 'object' && Object.values(createdDepartment)[0]?.id);
            }
            
            if (onSuccess) {
                setTimeout(() => {
                    onSuccess(departmentId);
                }, 300);
            }
        } catch (err) {
            let errorMessage = '';
            
            if (err.message) {
                errorMessage = err.message;
            } else {
                errorMessage = 'Error al crear el departamento';
            }
            
            if (err.response?.status === 415) {
                errorMessage = 'El servidor rechazó el formato de la petición. Por favor, contacta al administrador del sistema.';
            } else if (err.response?.status === 400) {
                errorMessage = 'La petición fue rechazada por el servidor. Verifica que los datos sean correctos.';
            } else if (err.message && err.message.includes('CORS')) {
                errorMessage = 'No se pudo acceder a una o más imágenes debido a restricciones de seguridad (CORS). Por favor, usa URLs de imágenes que permitan acceso desde navegadores web, o sube las imágenes directamente.';
            }
            
            setSubmitError(errorMessage);
            setSubmitting(false);
        }
    };

    return (
        <Box className="department-form" component="form" onSubmit={handleSubmit(onSubmit)}>
            <TextField
                label="Nombre"
                fullWidth
                margin="normal"
                {...register('name', { required: 'El nombre es requerido' })}
                error={!!errors.name}
                helperText={errors.name?.message}
            />

            <TextField
                label="Código"
                fullWidth
                margin="normal"
                {...register('code')}
            />

            <TextField
                label="Ubicación"
                fullWidth
                margin="normal"
                {...register('location')}
            />

            <Typography className="department-form__subtitle">
                URLs de Imágenes (máximo 5)
            </Typography>
            <Typography variant="caption" color="text.secondary" className="department-form__examples">
                Ejemplos de URLs que funcionan: https://placehold.co/400x300, https://picsum.photos/400/300, https://via.placeholder.com/400x300
            </Typography>

            {fields.map((field, index) => {
                const isLastField = index === fields.length - 1;
                const canAddMore = fields.length < 5;
                
                return (
                    <Box key={field.id} className="department-form__image-url">
                        <Box className="department-form__image-row">
                            <TextField
                                fullWidth
                                label={`URL de Imagen ${index + 1}`}
                                {...register(`images.${index}`, {
                                    validate: validateUrl,
                                })}
                                error={!!(errors.images && errors.images[index])}
                                helperText={errors.images?.[index]?.message}
                            />
                            {isLastField && canAddMore && (
                                <Button 
                                    type="button"
                                    onClick={handleAddImage} 
                                    className="department-form__add-image"
                                    startIcon={<AddIcon />}
                                    aria-label="Agregar URL"
                                >
                                    <span className="department-form__add-image-text">Agregar URL</span>
                                </Button>
                            )}
                            {fields.length > 1 && (
                                <IconButton
                                    onClick={() => {
                                        if (fields.length > 1) {
                                            remove(index);
                                        }
                                    }}
                                    color="error"
                                    className="department-form__delete-icon"
                                    aria-label="eliminar imagen"
                                >
                                    <DeleteIcon />
                                </IconButton>
                            )}
                        </Box>
                    </Box>
                );
            })}

            {submitError && <Alert severity="error">{submitError}</Alert>}

            <Button
                type="submit"
                variant="contained"
                disabled={submitting}
                className="department-form__submit"
            >
                {submitting ? 'Enviando...' : 'Crear Publicación'}
            </Button>
        </Box>
    );
};

export default DepartmentForm;
