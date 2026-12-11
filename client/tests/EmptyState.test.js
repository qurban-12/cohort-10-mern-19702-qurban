
import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmptyState } from '../src/components/EmptyState';

describe('EmptyState Component Tests', () => {
  it('should display the title and description', () => {
    render(
      <EmptyState
        title="No notes found"
        description="Create your first note to get started."
      />
    );

    expect(screen.getByText('No notes found')).toBeInTheDocument();
    expect(
      screen.getByText('Create your first note to get started.')
    ).toBeInTheDocument();
  });

  it('should display the action button when provided', () => {
    render(
      <EmptyState
        title="No notes"
        description="Start writing."
        actionLabel="Create Note"
        onAction={() => {}}
      />
    );

    expect(
      screen.getByRole('button', { name: 'Create Note' })
    ).toBeInTheDocument();
  });

  it('should call onAction when the button is clicked', () => {
    const onAction = jest.fn();

    render(
      <EmptyState
        title="No notes"
        description="Start writing."
        actionLabel="Create Note"
        onAction={onAction}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Create Note' }));

    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
