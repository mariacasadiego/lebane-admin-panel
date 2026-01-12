import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DepartmentTable from './DepartmentTable';

describe('DepartmentTable', () => {
  const mockData = [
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

  const mockOnRowClick = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should render table with correct data', () => {
    render(
      <DepartmentTable
        data={mockData}
        onRowClick={mockOnRowClick}
      />
    );

    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Nombre')).toBeInTheDocument();
    expect(screen.getByText('Código')).toBeInTheDocument();

    expect(screen.getByText('Department 1')).toBeInTheDocument();
    expect(screen.getByText('DEP001')).toBeInTheDocument();
    expect(screen.getByText('Department 2')).toBeInTheDocument();
  });

  test('should show message when there is no data', () => {
    render(
      <DepartmentTable
        data={[]}
        onRowClick={mockOnRowClick}
      />
    );

    expect(screen.getByText('No hay departamentos disponibles')).toBeInTheDocument();
  });

  test('should call onRowClick when clicking on name', async () => {
    const user = userEvent.setup();
    render(
      <DepartmentTable
        data={mockData}
        onRowClick={mockOnRowClick}
      />
    );

    const nombreCell = screen.getByText('Department 1');
    await user.click(nombreCell);

    expect(mockOnRowClick).toHaveBeenCalledWith(1);
  });
});
