import { renderHook, waitFor, act } from '@testing-library/react';
import { useDepartments } from './useDepartments';
import { fetchDepartments } from '../api/departments';

jest.mock('../api/departments', () => ({
  fetchDepartments: jest.fn(),
}));

describe('useDepartments', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should load departments correctly', async () => {
    const mockData = [
      { id: 1, nombre: 'Department 1', codigo: 'DEP001' },
      { id: 2, nombre: 'Department 2', codigo: 'DEP002' },
    ];

    fetchDepartments.mockResolvedValue(mockData);

    const { result } = renderHook(() => useDepartments());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.departments).toEqual(mockData);
    expect(result.current.error).toBe('');
  });

  test('should handle errors when loading departments', async () => {
    fetchDepartments.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useDepartments());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Error al cargar los departamentos');
    expect(result.current.departments).toEqual([]);
  });

  test('should allow reloading departments', async () => {
    const mockData = [{ id: 1, nombre: 'Department 1' }];
    fetchDepartments.mockResolvedValue(mockData);

    const { result } = renderHook(() => useDepartments());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    }, { timeout: 3000 });

    expect(result.current.departments).toEqual(mockData);

    const newMockData = [...mockData, { id: 2, nombre: 'Department 2' }];
    fetchDepartments.mockResolvedValue(newMockData);
    
    await act(async () => {
      result.current.reloadDepartments();
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.departments.length).toBe(2);
    }, { timeout: 3000 });
  });

  test('should handle data with content property', async () => {
    const mockData = {
      content: [
        { id: 1, nombre: 'Department 1' },
        { id: 2, nombre: 'Department 2' },
      ],
      totalElements: 2,
      totalPages: 1,
    };

    fetchDepartments.mockResolvedValue(mockData);

    const { result } = renderHook(() => useDepartments());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.departments).toEqual(mockData.content);
    expect(result.current.totalItems).toBe(2);
    expect(result.current.totalPages).toBe(1);
  });

  test('should handle data with departamentos property', async () => {
    const mockData = {
      departamentos: [
        { id: 1, nombre: 'Department 1' },
        { id: 2, nombre: 'Department 2' },
      ],
      total: 2,
      totalPages: 1,
    };

    fetchDepartments.mockResolvedValue(mockData);

    const { result } = renderHook(() => useDepartments());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.departments).toEqual(mockData.departamentos);
    expect(result.current.totalItems).toBe(2);
    expect(result.current.totalPages).toBe(1);
  });

  test('should handle empty or invalid data structure', async () => {
    const mockData = {};

    fetchDepartments.mockResolvedValue(mockData);

    const { result } = renderHook(() => useDepartments());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.departments).toEqual([]);
    expect(result.current.totalItems).toBe(0);
    expect(result.current.totalPages).toBe(0);
  });
});
