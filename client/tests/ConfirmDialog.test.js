import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { ConfirmDialog } from '../src/components/ConfirmDialog';

describe('ConfirmDialog component', () => {
  const defaultProps = {
    isOpen: true,
    title: 'Delete Note',
    description: 'Are you sure you want to delete this note?',
    onConfirm: jest.fn(),
    onCancel: jest.fn(),
  };

  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  test('does not render when isOpen is false', () => {
    render(<ConfirmDialog {...defaultProps} isOpen={false} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('renders title and description when open', () => {
    render(<ConfirmDialog {...defaultProps} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Delete Note')).toBeInTheDocument();
    expect(
      screen.getByText('Are you sure you want to delete this note?')
    ).toBeInTheDocument();
  });

  test('renders default button labels', () => {
    render(<ConfirmDialog {...defaultProps} />);

    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  test('renders custom button labels', () => {
    render(
      <ConfirmDialog
        {...defaultProps}
        confirmLabel="Delete"
        cancelLabel="Keep Note"
      />
    );

    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep Note' })).toBeInTheDocument();
  });

  test('calls onConfirm when confirm button is clicked', () => {
    render(<ConfirmDialog {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(defaultProps.onConfirm).toHaveBeenCalledTimes(1);
  });

  test('calls onCancel when cancel button is clicked', () => {
    render(<ConfirmDialog {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
  });

  test('calls onCancel when close button is clicked', () => {
    render(<ConfirmDialog {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));

    expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
  });

  test('calls onCancel when Escape key is pressed', () => {
    render(<ConfirmDialog {...defaultProps} />);

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
  });

  test('does not call onCancel for other keyboard keys', () => {
    render(<ConfirmDialog {...defaultProps} />);

    fireEvent.keyDown(window, { key: 'Enter' });

    expect(defaultProps.onCancel).not.toHaveBeenCalled();
  });

  test('renders danger variant by default', () => {
    const { container } = render(<ConfirmDialog {...defaultProps} />);

    expect(container.querySelector('.bg-red-50')).toBeInTheDocument();
  });

  test('renders non-danger variant', () => {
    const { container } = render(
      <ConfirmDialog {...defaultProps} variant="primary" />
    );

    expect(container.querySelector('.bg-indigo-50')).toBeInTheDocument();
  });
});