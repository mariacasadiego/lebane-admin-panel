import { useState, useEffect, useCallback } from 'react';
import { fetchDepartments } from '../api/departments';

export const useDepartments = (page = 0, limit = 25) => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [totalPages, setTotalPages] = useState(0);
    const [totalItems, setTotalItems] = useState(0);

    const loadDepartments = useCallback(async (currentPage = page, currentLimit = limit) => {
        try {
            setLoading(true);
            setError('');
            const data = await fetchDepartments(currentPage, currentLimit);
            
            if (Array.isArray(data)) {
                setDepartments(data);
                setTotalItems(data.length);
                setTotalPages(Math.ceil(data.length / currentLimit));
            } else if (data.content && Array.isArray(data.content)) {
                setDepartments(data.content);
                setTotalItems(data.totalElements || data.content.length);
                setTotalPages(data.totalPages || Math.ceil((data.totalElements || data.content.length) / currentLimit));
            } else if (data.departamentos && Array.isArray(data.departamentos)) {
                setDepartments(data.departamentos);
                setTotalItems(data.total || data.departamentos.length);
                setTotalPages(data.totalPages || Math.ceil((data.total || data.departamentos.length) / currentLimit));
            } else {
                setDepartments([]);
                setTotalItems(0);
                setTotalPages(0);
            }
            
            const loadedCount = Array.isArray(data) ? data.length : 
                               (data.content && Array.isArray(data.content) ? data.content.length : 
                               (data.departamentos && Array.isArray(data.departamentos) ? data.departamentos.length : 0));
            console.log('Departamentos cargados:', loadedCount);
        } catch (err) {
            console.error('Error al cargar departamentos:', err);
            setError('Error al cargar los departamentos');
        } finally {
            setLoading(false);
        }
    }, [page, limit]);

    useEffect(() => {
        loadDepartments(page, limit);
    }, [page, limit, loadDepartments]);

    return {
        departments,
        loading,
        error,
        totalPages,
        totalItems,
        reloadDepartments: () => loadDepartments(page, limit),
    };
};
