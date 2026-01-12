import '@testing-library/jest-dom';

jest.mock('react-slick', () => {
  return function Slider({ children }) {
    return <div data-testid="slider">{children}</div>;
  };
});

jest.mock('slick-carousel/slick/slick.css', () => ({}));
jest.mock('slick-carousel/slick/slick-theme.css', () => ({}));

global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));
