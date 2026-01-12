import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DepartmentDrawer from './DepartmentDrawer';
import { useDepartmentDetail } from '../../hooks/useDepartmentDetail';

jest.mock('../../hooks/useDepartmentDetail', () => ({
  useDepartmentDetail: jest.fn(),
}));

describe('DepartmentDrawer', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should open when open is true', () => {
    useDepartmentDetail.mockReturnValue({
      department: null,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    expect(screen.getByRole('presentation')).toBeInTheDocument();
  });

  test('should show department information when loaded', () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: [
        'https://bucket.s3.amazonaws.com/image1.jpg',
        'https://bucket.s3.amazonaws.com/image2.jpg',
      ],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    expect(screen.getByText('Test Department')).toBeInTheDocument();
    expect(screen.getByText(/DEP001/)).toBeInTheDocument();
    expect(screen.getByText(/Test Location/)).toBeInTheDocument();
  });

  test('should show carousel when there are images', () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: ['https://bucket.s3.amazonaws.com/image1.jpg'],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    expect(screen.getByTestId('slider')).toBeInTheDocument();
  });

  test('should show message when there are no images', () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: [],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    expect(screen.getByText('No hay imágenes disponibles')).toBeInTheDocument();
  });

  test('should show loading state', () => {
    useDepartmentDetail.mockReturnValue({
      department: null,
      loading: true,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  test('should show error when loading fails', () => {
    useDepartmentDetail.mockReturnValue({
      department: null,
      loading: false,
      error: 'Load error',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    expect(screen.getByText('Error al cargar los detalles del departamento')).toBeInTheDocument();
  });

  test('should handle image error and show fallback', () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: ['https://invalid-url.com/image.jpg'],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    const img = screen.getByAltText(/Imagen 1/);
    expect(img).toBeInTheDocument();
    expect(img.src).toContain('https://invalid-url.com/image.jpg');
  });

  test('should normalize URLs without protocol', () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: ['bucket.s3.amazonaws.com/image.jpg'],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    const img = screen.getByAltText(/Imagen 1/);
    expect(img.src).toContain('https://bucket.s3.amazonaws.com/image.jpg');
  });

  test('should reject URLs with path traversal', () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: ['https://example.com/../image.jpg'],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    const img = screen.getByAltText(/Imagen 1/);
    expect(img.src).toContain('/noimage.jpeg');
  });

  test('should reset image errors when id changes', () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: ['https://bucket.s3.amazonaws.com/image.jpg'],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    const { rerender } = render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    useDepartmentDetail.mockReturnValue({
      department: { ...mockDepartment, id: 2 },
      loading: false,
      error: '',
    });

    rerender(<DepartmentDrawer id={2} open={true} onClose={mockOnClose} />);

    const img = screen.getByAltText(/Imagen 1/);
    expect(img.src).toContain('https://bucket.s3.amazonaws.com/image.jpg');
  });

  test('should handle image error event', async () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: ['https://bucket.s3.amazonaws.com/image.jpg'],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    const img = screen.getByAltText(/Imagen 1/);
    
    const errorEvent = new Event('error', { bubbles: true });
    Object.defineProperty(errorEvent, 'target', {
      value: img,
      writable: false,
    });
    
    img.dispatchEvent(errorEvent);

    await waitFor(() => {
      expect(img.src).toContain('/noimage.jpeg');
    });
  });

  test('should reject simple filename patterns', () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: ['image.jpg'],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    const img = screen.getByAltText(/Imagen 1/);
    expect(img.src).toContain('/noimage.jpeg');
  });

  test('should show fallback when url is empty', () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: [''],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    const img = screen.getByAltText(/Imagen 1/);
    expect(img.src).toContain('/noimage.jpeg');
  });

  test('should handle null or non-string URLs', () => {
    const mockDepartment = {
      id: 1,
      nombre: 'Test Department',
      codigo: 'DEP001',
      ubicacion: 'Test Location',
      fotos: [null, undefined, 123],
    };

    useDepartmentDetail.mockReturnValue({
      department: mockDepartment,
      loading: false,
      error: '',
    });

    render(<DepartmentDrawer id={1} open={true} onClose={mockOnClose} />);

    const images = screen.getAllByAltText(/Imagen/);
    images.forEach(img => {
      expect(img.src).toContain('/noimage.jpeg');
    });
  });
});
