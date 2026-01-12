import { useState, useEffect, useMemo } from 'react';
import { useDepartments } from '../hooks/useDepartments';
import DepartmentTable from '../components/DepartmentTable/DepartmentTable';
import DepartmentDrawer from '../components/DepartmentDrawer/DepartmentDrawer';
import DepartmentForm from '../components/DepartmentForm/DepartmentForm';
import { CircularProgress, Alert, Button, Dialog, DialogTitle, DialogContent, IconButton, Backdrop } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import './Dashboard.scss';

const CREATED_DEPARTMENTS_KEY = 'created_departments_ids';

const Dashboard = () => {
    const [page, setPage] = useState(0);
    const [limit] = useState(5);
    const { departments, loading, error, reloadDepartments } = useDepartments(0, 1000);
    const [selectedId, setSelectedId] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [formOpen, setFormOpen] = useState(false);
    const [createdDepartmentIds, setCreatedDepartmentIds] = useState(() => {
        const stored = localStorage.getItem(CREATED_DEPARTMENTS_KEY);
        return stored ? JSON.parse(stored) : [];
    });

    useEffect(() => {
        localStorage.setItem(CREATED_DEPARTMENTS_KEY, JSON.stringify(createdDepartmentIds));
    }, [createdDepartmentIds]);

    const allFilteredDepartments = useMemo(() => {
        return departments.filter(dept => !createdDepartmentIds.includes(dept.id));
    }, [departments, createdDepartmentIds]);

    const filteredDepartments = useMemo(() => {
        const startIndex = page * limit;
        const endIndex = startIndex + limit;
        return allFilteredDepartments.slice(startIndex, endIndex);
    }, [allFilteredDepartments, page, limit]);

    const adjustedTotalItems = allFilteredDepartments.length;
    const adjustedTotalPages = Math.ceil(adjustedTotalItems / limit);

    const handleRowClick = (id) => {
        setSelectedId(id);
        setDrawerOpen(true);
    };

    const handleCreateClick = () => {
        setFormOpen(true);
    };

    const handleFormSuccess = async (createdDepartmentId) => {
        setFormOpen(false);
        
        if (createdDepartmentId) {
            setCreatedDepartmentIds(prev => {
                if (!prev.includes(createdDepartmentId)) {
                    return [...prev, createdDepartmentId];
                }
                return prev;
            });
        }
        
        setTimeout(async () => {
            console.log('Recargando lista de departamentos...');
            await reloadDepartments();
            console.log('Lista recargada');
        }, 300);
    };

    const handlePageChange = (event, newPage) => {
        setPage(newPage - 1);
    };

    const handleFormClose = () => {
        setFormOpen(false);
    };

    return (
        <main className="dashboard">
            <Backdrop
                open={formOpen}
                className="dashboard__backdrop"
            />
            <div className="dashboard__header">
                <h1 className="dashboard__title">Panel de Administración Lebane</h1>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleCreateClick}
                    className="dashboard__create-button"
                >
                    Crear Publicación
                </Button>
            </div>

            {loading && <CircularProgress />}
            {error && <Alert severity="error">{error}</Alert>}

            {!loading && !error && (
                <div className="dashboard__table-container">
                    <DepartmentTable 
                        data={filteredDepartments} 
                        onRowClick={handleRowClick}
                        page={page}
                        totalPages={adjustedTotalPages}
                        totalItems={adjustedTotalItems}
                        onPageChange={handlePageChange}
                    />
                </div>
            )}

            <DepartmentDrawer
                key={selectedId}
                id={selectedId}
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
            />

            <Dialog
                open={formOpen}
                onClose={handleFormClose}
                maxWidth="sm"
                fullWidth
                className="dashboard__dialog"
            >
                <DialogTitle className="dashboard__dialog-title">
                    Crear Nuevo Departamento
                    <IconButton
                        onClick={handleFormClose}
                        className="dashboard__dialog-close"
                        aria-label="cerrar"
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <DepartmentForm 
                        onSuccess={handleFormSuccess}
                    />
                </DialogContent>
            </Dialog>
        </main>
    );
};

export default Dashboard;
