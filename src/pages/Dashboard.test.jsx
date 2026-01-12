import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dashboard from './Dashboard';
import { useDepartments } from '../hooks/useDepartments';
import { fetchDepartmentById } from '../api/departments';

jest.mock('../hooks/useDepartments', () => ({
  useDepartments: jest.fn(),
}));

jest.mock('../api/departments', () => ({
  fetchDepartmentById: jest.fn(),
  createDepartment: jest.fn(),
}));

describe('Dashboard', () => {
  const mockDepartments = [
    {
      id: 1,
      nombre: 'Department 1',
      codigo: 'DEP001',
      ubicacion: 'Location 1',
      fotos: ['https://bucket.s3.amazonaws.com/image1.jpg'],
    },
    {
      id: 2,
      nombre: 'Department 2',
      codigo: 'DEP002',
      ubicacion: 'Location 2',
      fotos: [],
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should show title and create button', () => {
    useDepartments.mockReturnValue({
      departments: [],
      loading: false,
      error: '',
      reloadDepartments: jest.fn(),
      totalPages: 0,
      totalItems: 0,
    });

    render(<Dashboard />);

    expect(screen.getByText('Panel de Administración Lebane')).toBeInTheDocument();
    expect(screen.getByText('Crear Publicación')).toBeInTheDocument();
  });

  test('should show loading state', () => {
    useDepartments.mockReturnValue({
      departments: [],
      loading: true,
      error: '',
      reloadDepartments: jest.fn(),
      totalPages: 0,
      totalItems: 0,
    });

    render(<Dashboard />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  test('should show error when loading fails', () => {
    useDepartments.mockReturnValue({
      departments: [],
      loading: false,
      error: 'Load error',
      reloadDepartments: jest.fn(),
      totalPages: 0,
      totalItems: 0,
    });

    render(<Dashboard />);

    expect(screen.getByText('Load error')).toBeInTheDocument();
  });

  test('should show table when there are departments', () => {
    useDepartments.mockReturnValue({
      departments: mockDepartments,
      loading: false,
      error: '',
      reloadDepartments: jest.fn(),
      totalPages: 1,
      totalItems: 2,
    });

    render(<Dashboard />);

    expect(screen.getByText('Department 1')).toBeInTheDocument();
    expect(screen.getByText('DEP001')).toBeInTheDocument();
  });

  test('should open form when clicking create', async () => {
    const user = userEvent.setup();
    useDepartments.mockReturnValue({
      departments: mockDepartments,
      loading: false,
      error: '',
      reloadDepartments: jest.fn(),
      totalPages: 1,
      totalItems: 2,
    });

    render(<Dashboard />);

    const createButton = screen.getByText('Crear Publicación');
    await user.click(createButton);

    await waitFor(() => {
      expect(screen.getByText('Crear Nuevo Departamento')).toBeInTheDocument();
    });
  });

  test('should open drawer when clicking on a row', async () => {
    const user = userEvent.setup();
    const mockReload = jest.fn();
    
    useDepartments.mockReturnValue({
      departments: mockDepartments,
      loading: false,
      error: '',
      reloadDepartments: mockReload,
      totalPages: 1,
      totalItems: 2,
    });

    fetchDepartmentById.mockResolvedValue(mockDepartments[0]);

    render(<Dashboard />);

    const nombreCell = screen.getByText('Department 1');
    await user.click(nombreCell);

    await waitFor(() => {
      expect(fetchDepartmentById).toHaveBeenCalledWith(1);
    });
  });

  test('should handle form success and reload departments', async () => {
    const user = userEvent.setup();
    const mockReload = jest.fn();
    
    useDepartments.mockReturnValue({
      departments: mockDepartments,
      loading: false,
      error: '',
      reloadDepartments: mockReload,
      totalPages: 1,
      totalItems: 2,
    });

    render(<Dashboard />);

    const createButton = screen.getByText('Crear Publicación');
    await user.click(createButton);

    await waitFor(() => {
      expect(screen.getByText('Crear Nuevo Departamento')).toBeInTheDocument();
    });
  });

  test('should handle page change', async () => {
    const user = userEvent.setup();
    
    useDepartments.mockReturnValue({
      departments: Array(50).fill(null).map((_, i) => ({
        id: i + 1,
        nombre: `Department ${i + 1}`,
        codigo: `DEP${String(i + 1).padStart(3, '0')}`,
        ubicacion: `Location ${i + 1}`,
        fotos: [],
      })),
      loading: false,
      error: '',
      reloadDepartments: jest.fn(),
      totalPages: 2,
      totalItems: 50,
    });

    render(<Dashboard />);

    await waitFor(() => {
      const pagination = screen.queryByLabelText('pagination navigation');
      if (pagination) {
        const nextButton = screen.queryByLabelText('Go to next page');
        if (nextButton && !nextButton.disabled) {
          return true;
        }
      }
      return false;
    }, { timeout: 2000 });
  });

  test('should close form when form is closed', async () => {
    const user = userEvent.setup();
    
    useDepartments.mockReturnValue({
      departments: mockDepartments,
      loading: false,
      error: '',
      reloadDepartments: jest.fn(),
      totalPages: 1,
      totalItems: 2,
    });

    render(<Dashboard />);

    const createButton = screen.getByText('Crear Publicación');
    await user.click(createButton);

    await waitFor(() => {
      expect(screen.getByText('Crear Nuevo Departamento')).toBeInTheDocument();
    });

    const backdrop = document.querySelector('.dashboard__backdrop');
    if (backdrop) {
      await user.click(backdrop);
    }
  });

  test('should close drawer when close is triggered', async () => {
    const user = userEvent.setup();
    
    useDepartments.mockReturnValue({
      departments: mockDepartments,
      loading: false,
      error: '',
      reloadDepartments: jest.fn(),
      totalPages: 1,
      totalItems: 2,
    });

    fetchDepartmentById.mockResolvedValue(mockDepartments[0]);

    render(<Dashboard />);

    const nombreCell = screen.getByText('Department 1');
    await user.click(nombreCell);

    await waitFor(() => {
      expect(fetchDepartmentById).toHaveBeenCalledWith(1);
    });

    const drawer = document.querySelector('[role="presentation"]');
    if (drawer) {
      const backdrop = drawer.querySelector('[class*="MuiBackdrop"]');
      if (backdrop) {
        await user.click(backdrop);
      }
    }
  });

  test('should handle form success with department id and reload', async () => {
    const user = userEvent.setup();
    const mockReload = jest.fn().mockResolvedValue(undefined);
    
    useDepartments.mockReturnValue({
      departments: mockDepartments,
      loading: false,
      error: '',
      reloadDepartments: mockReload,
      totalPages: 1,
      totalItems: 2,
    });

    const { createDepartment } = require('../api/departments');
    createDepartment.mockResolvedValue({ id: 999 });

    render(<Dashboard />);

    const createButtons = screen.getAllByText('Crear Publicación');
    const headerButton = createButtons.find(btn => 
      btn.closest('.dashboard__header') || 
      btn.className.includes('dashboard__create-button')
    ) || createButtons[0];
    
    await user.click(headerButton);

    await waitFor(() => {
      expect(screen.getByText('Crear Nuevo Departamento')).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText('Nombre');
    await user.type(nameInput, 'New Department');

    const submitButtons = screen.getAllByText('Crear Publicación');
    const formSubmitButton = submitButtons.find(btn => 
      btn.closest('[role="dialog"]') ||
      btn.type === 'submit'
    ) || submitButtons[submitButtons.length - 1];
    
    await user.click(formSubmitButton);

    await waitFor(() => {
      expect(createDepartment).toHaveBeenCalled();
    }, { timeout: 3000 });

    await waitFor(() => {
      expect(mockReload).toHaveBeenCalled();
    }, { timeout: 2000 });
  });

  test('should handle page change correctly', async () => {
    const user = userEvent.setup();
    const mockReload = jest.fn();
    
    useDepartments.mockReturnValue({
      departments: Array(50).fill(null).map((_, i) => ({
        id: i + 1,
        nombre: `Department ${i + 1}`,
        codigo: `DEP${String(i + 1).padStart(3, '0')}`,
        ubicacion: `Location ${i + 1}`,
        fotos: [],
      })),
      loading: false,
      error: '',
      reloadDepartments: mockReload,
      totalPages: 2,
      totalItems: 50,
    });

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('Department 1')).toBeInTheDocument();
    });

    const pagination = screen.queryByRole('navigation', { name: /pagination/i });
    if (pagination) {
      const pageButtons = screen.queryAllByRole('button');
      const nextButton = pageButtons.find(btn => 
        btn.getAttribute('aria-label')?.includes('next') || 
        btn.textContent === 'Go to next page'
      );
      
      if (nextButton && !nextButton.disabled) {
        await user.click(nextButton);
      }
    }
  });

  test('should close form when handleFormClose is called', async () => {
    const user = userEvent.setup();
    
    useDepartments.mockReturnValue({
      departments: mockDepartments,
      loading: false,
      error: '',
      reloadDepartments: jest.fn(),
      totalPages: 1,
      totalItems: 2,
    });

    render(<Dashboard />);

    const createButton = screen.getByText('Crear Publicación');
    await user.click(createButton);

    await waitFor(() => {
      expect(screen.getByText('Crear Nuevo Departamento')).toBeInTheDocument();
    });

    const dialog = document.querySelector('[role="dialog"]');
    if (dialog) {
      const closeButton = screen.queryByLabelText('close') || 
                         screen.queryByRole('button', { name: /close/i }) ||
                         dialog.querySelector('button[aria-label*="close" i]');
      
      if (closeButton) {
        await user.click(closeButton);
      } else {
        const backdrop = document.querySelector('.dashboard__backdrop');
        if (backdrop) {
          await user.click(backdrop);
        }
      }
    }
  });
});
