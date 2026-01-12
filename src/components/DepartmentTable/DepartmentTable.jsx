import ImageThumbnail from '../ImageThumbnail/ImageThumbnail';
import {
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    TableContainer,
    Paper,
    Pagination,
    Box,
    Typography,
} from '@mui/material';
import './DepartmentTable.scss';

const DepartmentTable = ({ data, onRowClick, page = 0, totalPages = 0, totalItems = 0, onPageChange }) => {
    return (
        <div className="department-table-wrapper">
            <TableContainer component={Paper} className="department-table">
                <Table aria-label="tabla de departamentos">
                    <TableHead>
                        <TableRow>
                            <TableCell>ID</TableCell>
                            <TableCell>Nombre</TableCell>
                            <TableCell>Código</TableCell>
                            <TableCell></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center">
                                    No hay departamentos disponibles
                                </TableCell>
                            </TableRow>
                        ) : (
                            data.map((department) => (
                                <TableRow
                                    key={department.id}
                                    className="department-table__row"
                                    hover
                                    onClick={() => onRowClick(department.id)}
                                >
                                    <TableCell>{department.id || '-'}</TableCell>
                                    <TableCell>
                                        {department.nombre || '-'}
                                    </TableCell>
                                    <TableCell>{department.codigo || '-'}</TableCell>
                                    <TableCell>
                                        <ImageThumbnail 
                                            src={department.fotos?.[0]} 
                                            alt={department.nombre || 'Departamento'} 
                                        />
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            {onPageChange && totalPages > 0 && (
                <Box className="department-table__pagination">
                    <Typography variant="body2" color="text.secondary">
                        Mostrando {data.length} de {totalItems} departamentos
                    </Typography>
                    <Pagination
                        count={totalPages}
                        page={page + 1}
                        onChange={onPageChange}
                        color="standard"
                        showFirstButton
                        showLastButton
                        size="large"
                        className="department-table__pagination-controls"
                    />
                </Box>
            )}
        </div>
    );
};

export default DepartmentTable;
