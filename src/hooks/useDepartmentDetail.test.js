import { renderHook, waitFor } from '@testing-library/react';
import { useDepartmentDetail } from './useDepartmentDetail';
import { fetchDepartmentById } from '../api/departments';

jest.mock('../api/departments', () => ({
  fetchDepartmentById: jest.fn(),
}));

describe('useDepartmentDetail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should load department details when open is true', async () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: ['https://bucket.s3.amazonaws.com/image.jpg'],
    };

    fetchDepartmentById.mockResolvedValue(mockDepartment);

    const { result } = renderHook(() => useDepartmentDetail(1, true));

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.department).toEqual(mockDepartment);
    expect(result.current.error).toBe('');
  });

  test('should not load when open is false', () => {
    const { result } = renderHook(() => useDepartmentDetail(1, false));

    expect(result.current.loading).toBe(false);
    expect(result.current.department).toBe(null);
    expect(fetchDepartmentById).not.toHaveBeenCalled();
  });

  test('should handle errors when loading details', async () => {
    fetchDepartmentById.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useDepartmentDetail(1, true));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Error al cargar los detalles del departamento');
    expect(result.current.department).toBe(null);
  });

  test('should clear data when id changes', async () => {
    const mockDepartment = { id: 1, nombre: 'Department 1' };
    fetchDepartmentById.mockResolvedValue(mockDepartment);

    const { result, rerender } = renderHook(
      ({ id, open }) => useDepartmentDetail(id, open),
      { initialProps: { id: 1, open: true } }
    );

    await waitFor(() => {
      expect(result.current.department).toEqual(mockDepartment);
    });

    rerender({ id: 2, open: true });

    expect(result.current.loading).toBe(true);
  });
});
