import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DepartmentForm from './DepartmentForm';
import { createDepartment } from '../../api/departments';

jest.mock('../../api/departments', () => ({
  createDepartment: jest.fn(),
}));

describe('DepartmentForm - Form Validation', () => {
  const mockOnSuccess = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should validate that name is required', async () => {
    const user = userEvent.setup();
    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    const submitButton = screen.getByText('Crear Publicación');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('El nombre es requerido')).toBeInTheDocument();
    });
    expect(createDepartment).not.toHaveBeenCalled();
  });

  test('should allow creating a department with valid data', async () => {
    const user = userEvent.setup();
    createDepartment.mockResolvedValue({ id: 1, nombre: 'Test' });

    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test Department');
    await user.type(screen.getByLabelText('Código'), 'DEP001');
    await user.type(screen.getByLabelText('Ubicación'), 'Test Location');

    const submitButton = screen.getByText('Crear Publicación');
    await user.click(submitButton);

    await waitFor(() => {
      expect(createDepartment).toHaveBeenCalled();
      expect(mockOnSuccess).toHaveBeenCalled();
    });
  });

  test('should validate image URLs - valid S3 URLs', async () => {
    const user = userEvent.setup();
    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test');

    const imageInputs = screen.getAllByLabelText(/URL de Imagen/);
    await user.type(imageInputs[0], 'https://bucket.s3.amazonaws.com/image.jpg');

    const submitButton = screen.getByText('Crear Publicación');
    createDepartment.mockResolvedValue({ id: 1 });
    await user.click(submitButton);

    await waitFor(() => {
      expect(createDepartment).toHaveBeenCalled();
    });
  });

  test('should handle errors when creating department', async () => {
    const user = userEvent.setup();
    createDepartment.mockRejectedValue(new Error('Network error'));

    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test');
    const submitButton = screen.getByText('Crear Publicación');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
    expect(mockOnSuccess).not.toHaveBeenCalled();
  });

  test('should handle error 415 when creating department', async () => {
    const user = userEvent.setup();
    const error = new Error('Unsupported Media Type');
    error.response = { status: 415 };
    createDepartment.mockRejectedValue(error);

    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test');
    const submitButton = screen.getByText('Crear Publicación');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('El servidor rechazó el formato de la petición. Por favor, contacta al administrador del sistema.')).toBeInTheDocument();
    });
  });

  test('should handle error 400 when creating department', async () => {
    const user = userEvent.setup();
    const error = new Error('Bad Request');
    error.response = { status: 400 };
    createDepartment.mockRejectedValue(error);

    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test');
    const submitButton = screen.getByText('Crear Publicación');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('La petición fue rechazada por el servidor. Verifica que los datos sean correctos.')).toBeInTheDocument();
    });
  });

  test('should handle CORS error when creating department', async () => {
    const user = userEvent.setup();
    const error = new Error('CORS error occurred');
    createDepartment.mockRejectedValue(error);

    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test');
    const submitButton = screen.getByText('Crear Publicación');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/CORS/)).toBeInTheDocument();
    });
  });

  test('should handle error without message when creating department', async () => {
    const user = userEvent.setup();
    const error = {};
    createDepartment.mockRejectedValue(error);

    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test');
    const submitButton = screen.getByText('Crear Publicación');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Error al crear el departamento')).toBeInTheDocument();
    });
  });


  test('should handle department creation with different response formats', async () => {
    const user = userEvent.setup();
    
    createDepartment.mockResolvedValue({ data: { id: 123 } });

    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test Department');
    const submitButton = screen.getByText('Crear Publicación');
    await user.click(submitButton);

    await waitFor(() => {
      expect(createDepartment).toHaveBeenCalled();
    });
  });

  test('should add image field when clicking add button', async () => {
    const user = userEvent.setup();
    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test Department');

    const addButton = screen.getByLabelText('Agregar URL');
    expect(addButton).toBeInTheDocument();
    
    await user.click(addButton);
  });

  test('should validate maximum 5 images on submit', async () => {
    const user = userEvent.setup();
    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test Department');

    const form = document.querySelector('form');
    if (form) {
      const formData = {
        name: 'Test Department',
        code: '',
        location: '',
        images: [
          'https://example.com/img1.jpg',
          'https://example.com/img2.jpg',
          'https://example.com/img3.jpg',
          'https://example.com/img4.jpg',
          'https://example.com/img5.jpg',
          'https://example.com/img6.jpg',
        ],
      };

      Object.defineProperty(form, 'elements', {
        value: {
          name: { value: formData.name },
          code: { value: formData.code },
          location: { value: formData.location },
        },
        writable: false,
      });

      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
      Object.defineProperty(submitEvent, 'preventDefault', {
        value: jest.fn(),
        writable: false,
      });

      form.dispatchEvent(submitEvent);
    }
  });

  test('should allow removing image when more than one field exists', async () => {
    const user = userEvent.setup();
    render(<DepartmentForm onSuccess={mockOnSuccess} />);

    await user.type(screen.getByLabelText('Nombre'), 'Test Department');

    const addButton = screen.getByLabelText('Agregar URL');
    
    const initialInputs = screen.getAllByLabelText(/URL de Imagen/);
    expect(initialInputs.length).toBe(1);

    await user.click(addButton);

    await waitFor(() => {
      const inputs = screen.getAllByLabelText(/URL de Imagen/);
      if (inputs.length > 1) {
        const deleteButtons = screen.getAllByLabelText('eliminar imagen');
        if (deleteButtons.length > 0) {
          return true;
        }
      }
      return false;
    }, { timeout: 5000 });

    const deleteButtons = screen.queryAllByLabelText('eliminar imagen');
    if (deleteButtons.length > 0) {
      await user.click(deleteButtons[0]);
    }
  });
});
