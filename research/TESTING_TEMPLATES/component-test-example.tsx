/**
 * Sample React Component Test
 * 
 * Demonstrates best practices for testing React components
 * with React Testing Library and Jest.
 * 
 * Copy to: src/components/Button.test.tsx
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

// ==========================================
// Test Suite
// ==========================================
describe('Button', () => {
  // Setup user event for each test
  const setup = () => {
    const user = userEvent.setup();
    return { user };
  };

  // ==========================================
  // Rendering Tests
  // ==========================================
  describe('rendering', () => {
    it('renders with default props', () => {
      // Arrange & Act
      render(<Button>Click me</Button>);

      // Assert
      expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
    });

    it('renders with custom className', () => {
      render(<Button className="custom-class">Click me</Button>);

      expect(screen.getByRole('button')).toHaveClass('custom-class');
    });

    it('renders as disabled when disabled prop is true', () => {
      render(<Button disabled>Click me</Button>);

      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('renders with different variants', () => {
      const { rerender } = render(<Button variant="primary">Primary</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn-primary');

      rerender(<Button variant="secondary">Secondary</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn-secondary');

      rerender(<Button variant="danger">Danger</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn-danger');
    });
  });

  // ==========================================
  // Interaction Tests
  // ==========================================
  describe('interactions', () => {
    it('calls onClick handler when clicked', async () => {
      // Arrange
      const handleClick = jest.fn();
      const { user } = setup();
      render(<Button onClick={handleClick}>Click me</Button>);

      // Act
      await user.click(screen.getByRole('button', { name: /click me/i }));

      // Assert
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('does not call onClick when disabled', async () => {
      // Arrange
      const handleClick = jest.fn();
      const { user } = setup();
      render(
        <Button onClick={handleClick} disabled>
          Click me
        </Button>
      );

      // Act
      await user.click(screen.getByRole('button'));

      // Assert
      expect(handleClick).not.toHaveBeenCalled();
    });

    it('calls onClick when Enter key is pressed', async () => {
      // Arrange
      const handleClick = jest.fn();
      const { user } = setup();
      render(<Button onClick={handleClick}>Click me</Button>);

      // Act
      await user.type(screen.getByRole('button'), '{enter}');

      // Assert
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('calls onClick when Space key is pressed', async () => {
      // Arrange
      const handleClick = jest.fn();
      const { user } = setup();
      render(<Button onClick={handleClick}>Click me</Button>);

      // Act
      await user.type(screen.getByRole('button'), ' ');

      // Assert
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  // ==========================================
  // Accessibility Tests
  // ==========================================
  describe('accessibility', () => {
    it('has correct button role', () => {
      render(<Button>Click me</Button>);

      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('supports aria-label', () => {
      render(<Button aria-label="Close dialog">×</Button>);

      expect(screen.getByLabelText(/close dialog/i)).toBeInTheDocument();
    });

    it('has correct focus behavior', async () => {
      const { user } = setup();
      render(<Button>Click me</Button>);

      const button = screen.getByRole('button');
      await user.tab();

      expect(button).toHaveFocus();
    });
  });

  // ==========================================
  // Loading State Tests
  // ==========================================
  describe('loading state', () => {
    it('shows loading spinner when loading', () => {
      render(<Button isLoading>Submit</Button>);

      expect(screen.getByRole('button')).toBeDisabled();
      expect(screen.getByLabelText(/loading/i)).toBeInTheDocument();
    });

    it('hides text content when loading and loadingText is not provided', () => {
      render(<Button isLoading>Submit</Button>);

      expect(screen.queryByText('Submit')).not.toBeVisible();
    });

    it('shows loading text when provided', () => {
      render(<Button isLoading loadingText="Saving...">Submit</Button>);

      expect(screen.getByText(/saving/i)).toBeInTheDocument();
    });
  });
});
