import { useState, useEffect } from 'react';
import { fetchDepartmentById } from '../api/departments';

export const useDepartmentDetail = (id, open) => {
    const [department, setDepartment] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open || !id) {
            setDepartment(null);
            setError('');
            return;
        }

        const loadDetail = async () => {
            setLoading(true);
            setError('');
            try {
                const data = await fetchDepartmentById(id);
                setDepartment(data);
            } catch {
                setError('Error al cargar los detalles del departamento');
            } finally {
                setLoading(false);
            }
        };

        loadDetail();
    }, [id, open]);

    return {
        department,
        loading,
        error,
    };
};
