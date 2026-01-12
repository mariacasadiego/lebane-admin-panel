import axios from 'axios';

const BASE_URL = '/api/codechallenge/departamentos';

export const fetchDepartments = async (page = 0, limit = 25) => {
    try {
        let response;
        try {
            response = await axios.get(BASE_URL, {
                params: {
                    pagina: page,
                    cantidad: limit,
                },
            });
        } catch {
            console.warn('GET con parámetros falló, intentando sin parámetros');
            response = await axios.get(BASE_URL);
        }
        return response.data;
    } catch (error) {
        console.error('Failed to fetch departments:', error);
        if (error.response) {
            console.error('GET Response data:', error.response.data);
            console.error('GET Response status:', error.response.status);
        }
        throw new Error('Could not fetch departments');
    }
};

export const fetchDepartmentById = async (id) => {
    try {
        const response = await axios.get(`${BASE_URL}/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Failed to fetch department ${id}:`, error);
        throw new Error('Could not fetch department details');
    }
};

const isValidUrl = (url) => {
    try {
        const urlObj = new URL(url.startsWith('http://') || url.startsWith('https://')
            ? url
            : `https://${url}`);
        return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
        return false;
    }
};

const optimizeImage = (blob) => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        const objectUrl = URL.createObjectURL(blob);

        img.onload = () => {
            try {
                let width = img.width;
                let height = img.height;
                const MAX_DIMENSION = 400;

                if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
                    if (width > height) {
                        height = (height / width) * MAX_DIMENSION;
                        width = MAX_DIMENSION;
                    } else {
                        width = (width / height) * MAX_DIMENSION;
                        height = MAX_DIMENSION;
                    }
                }

                canvas.width = width;
                canvas.height = height;

                ctx.drawImage(img, 0, 0, width, height);

                canvas.toBlob(
                    (optimizedBlob) => {
                        URL.revokeObjectURL(objectUrl);

                        if (optimizedBlob) {
                            resolve(optimizedBlob);
                        } else {
                            reject(new Error('Error al optimizar la imagen'));
                        }
                    },
                    'image/jpeg',
                    0.5
                );
            } catch (error) {
                URL.revokeObjectURL(objectUrl);
                reject(error);
            }
        };

        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Error al cargar la imagen para optimización'));
        };

        img.src = objectUrl;
    });
};

const urlToBlob = async (url) => {
    try {
        if (!url || typeof url !== 'string' || !url.trim()) {
            throw new Error('URL vacía o inválida');
        }

        let normalizedUrl = url.trim();
        if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
            normalizedUrl = `https://${normalizedUrl}`;
        }

        if (!isValidUrl(normalizedUrl)) {
            throw new Error(`URL inválida: ${normalizedUrl}`);
        }

        let response;
        try {
            response = await fetch(normalizedUrl, {
                mode: 'cors',
                credentials: 'omit',
                cache: 'no-cache',
            });
        } catch {
            console.warn(`CORS error para ${normalizedUrl}, intentando alternativa...`);
            throw new Error(`No se pudo acceder a la imagen debido a restricciones CORS: ${normalizedUrl}`);
        }

        if (!response.ok) {
            throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
        }

        const blob = await response.blob();

        if (!blob || blob.size === 0) {
            throw new Error('Empty blob received');
        }

        if (!blob.type.startsWith('image/')) {
            throw new Error(`El archivo no es una imagen: ${blob.type}`);
        }

        const MAX_SIZE = 0.5 * 1024 * 1024;
        let optimizedBlob = blob;

        if (blob.size > MAX_SIZE || blob.size > 200 * 1024) {
            console.warn(`Imagen grande (${(blob.size / 1024).toFixed(2)}KB), optimizando...`);
            optimizedBlob = await optimizeImage(blob);
            console.log(`Imagen optimizada: ${(optimizedBlob.size / 1024).toFixed(2)}KB`);
        }

        const fileName = normalizedUrl.split('/').pop() || 'image.jpg';
        const cleanFileName = fileName.split('?')[0] || 'image.jpg';
        const mimeType = optimizedBlob.type || 'image/jpeg';

        return new File([optimizedBlob], cleanFileName, { type: mimeType });
    } catch (error) {
        console.warn(`Error converting URL to blob for ${url}:`, error);
        throw error;
    }
};

export const createDepartment = async (department, images = []) => {
    const nombre = (department.nombre || '').trim();
    const codigo = (department.codigo || '').trim();
    const ubicacion = (department.ubicacion || '').trim();

    if (!nombre) {
        throw new Error('El nombre del departamento es requerido');
    }

    const departamentoData = { nombre };
    if (codigo) departamentoData.codigo = codigo;
    if (ubicacion) departamentoData.ubicacion = ubicacion;

    const formData = new FormData();

    formData.append('departamento', JSON.stringify(departamentoData));

    const imageFiles = [];
    const imageErrors = [];

    const validImages = images.filter(img => img && img.trim());

    for (const imageUrl of validImages) {
        try {
            const imageFile = await urlToBlob(imageUrl.trim());
            imageFiles.push(imageFile);
            formData.append('imagenes', imageFile, imageFile.name);
        } catch (error) {
            const errorMsg = error.message || 'Error desconocido';
            imageErrors.push(`${imageUrl}: ${errorMsg}`);
            console.warn(`Skipping invalid image URL: ${imageUrl}`, error);
        }
    }

    if (imageErrors.length > 0) {
        if (imageFiles.length === 0 && images.filter(Boolean).length > 0) {
            console.warn('Todas las imágenes fallaron, creando departamento sin imágenes');
        } else {
            console.warn(`Algunas imágenes fallaron: ${imageErrors.join('; ')}`);
        }
    }

    console.log('Creating department with FormData:', {
        departamento: departamentoData,
        departamentoJSON: JSON.stringify(departamentoData),
        imagenes: imageFiles.length,
        errores: imageErrors.length,
        imageSizes: imageFiles.map(f => `${f.name}: ${(f.size / 1024).toFixed(2)}KB`)
    });

    console.log('FormData keys:', Array.from(formData.keys()));

    try {
        const response = await axios.post(BASE_URL, formData, {
            headers: {},
        });

        console.log('Department created successfully');
        console.log('Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Failed to create department:', error);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
            console.error('Response headers:', error.response.headers);
        }

        let errorMessage = 'No se pudo crear el departamento';

        if (error.response?.data) {
            if (typeof error.response.data === 'string') {
                errorMessage = error.response.data;
            } else if (error.response.data.message) {
                errorMessage = error.response.data.message;
            } else if (error.response.data.error) {
                errorMessage = error.response.data.error;
            } else {
                errorMessage = JSON.stringify(error.response.data);
            }
        }

        if (error.response?.status === 400) {
            errorMessage = `Error 400 - Bad Request: ${errorMessage}. Verifica que el nombre sea válido y que las imágenes sean correctas.`;
        } else if (error.response?.status === 413) {
            errorMessage = 'La imagen es demasiado grande. Por favor, usa una imagen más pequeña o una URL de imagen más ligera.';
        }

        throw new Error(errorMessage);
    }
};

