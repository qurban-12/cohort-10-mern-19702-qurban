import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import { SearchBar } from '../src/components/SearchBar';
import { NOTE_CATEGORIES } from '../src/services/noteService';

describe('SearchBar component', () => {
  const defaultProps = {
    searchQuery: '',
    onSearchChange: jest.fn(),
    selectedCategory: 'All',
    onCategoryChange: jest.fn(),
    sortField: 'updatedAt',
    onSortFieldChange: jest.fn(),
    sortDirection: 'desc',
    onSortDirectionToggle: jest.fn(),
    viewMode: 'grid',
    onViewModeChange: jest.fn(),
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders search input', () => {
    render(<SearchBar {...defaultProps} />);

    expect(screen.getByRole('searchbox', { name: 'Search notes' }))
      .toBeInTheDocument();
  });

  test('calls onSearchChange when search input changes', () => {
    render(<SearchBar {...defaultProps} />);

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'Meeting notes' },
    });

    expect(defaultProps.onSearchChange)
      .toHaveBeenCalledWith('Meeting notes');
  });

  test('does not show clear button when search is empty', () => {
    render(<SearchBar {...defaultProps} />);

    expect(screen.queryByRole('button', { name: 'Clear search' }))
      .not.toBeInTheDocument();
  });

  test('shows clear button when search has text', () => {
    render(<SearchBar {...defaultProps} searchQuery="Meeting" />);

    expect(screen.getByRole('button', { name: 'Clear search' }))
      .toBeInTheDocument();
  });

  test('clears search when clear button is clicked', () => {
    render(<SearchBar {...defaultProps} searchQuery="Meeting" />);

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(defaultProps.onSearchChange).toHaveBeenCalledWith('');
  });

  test('renders sort options', () => {
    render(<SearchBar {...defaultProps} />);

    expect(screen.getByRole('option', { name: 'Updated Date' }))
      .toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Created Date' }))
      .toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Title' }))
      .toBeInTheDocument();
  });

  test('calls onSortFieldChange when sort field changes', () => {
    render(<SearchBar {...defaultProps} />);

    fireEvent.change(screen.getByLabelText('Sort by'), {
      target: { value: 'title' },
    });

    expect(defaultProps.onSortFieldChange).toHaveBeenCalledWith('title');
  });

  test('shows descending sort direction by default', () => {
    render(<SearchBar {...defaultProps} />);

    expect(
      screen.getByRole('button', { name: 'Sort direction: descending' })
    ).toHaveAttribute('title', 'Newest first');
  });

  test('shows ascending sort direction', () => {
    render(<SearchBar {...defaultProps} sortDirection="asc" />);

    expect(
      screen.getByRole('button', { name: 'Sort direction: ascending' })
    ).toHaveAttribute('title', 'Oldest first');
  });

  test('calls onSortDirectionToggle when sort button is clicked', () => {
    render(<SearchBar {...defaultProps} />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Sort direction: descending' })
    );

    expect(defaultProps.onSortDirectionToggle).toHaveBeenCalledTimes(1);
  });

  test('renders grid and list view buttons', () => {
    render(<SearchBar {...defaultProps} />);

    expect(screen.getByRole('button', { name: 'Grid view' }))
      .toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'List view' }))
      .toBeInTheDocument();
  });

  test('marks grid view as selected', () => {
    render(<SearchBar {...defaultProps} viewMode="grid" />);

    expect(screen.getByRole('button', { name: 'Grid view' }))
      .toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'List view' }))
      .toHaveAttribute('aria-pressed', 'false');
  });

  test('marks list view as selected', () => {
    render(<SearchBar {...defaultProps} viewMode="list" />);

    expect(screen.getByRole('button', { name: 'List view' }))
      .toHaveAttribute('aria-pressed', 'true');
  });

  test('calls onViewModeChange when grid view is clicked', () => {
    render(<SearchBar {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Grid view' }));

    expect(defaultProps.onViewModeChange).toHaveBeenCalledWith('grid');
  });

  test('calls onViewModeChange when list view is clicked', () => {
    render(<SearchBar {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'List view' }));

    expect(defaultProps.onViewModeChange).toHaveBeenCalledWith('list');
  });

  test('renders all note categories', () => {
    render(<SearchBar {...defaultProps} />);

    expect(screen.getByRole('tab', { name: 'All' })).toBeInTheDocument();

    NOTE_CATEGORIES.forEach((category) => {
      expect(screen.getByRole('tab', { name: category }))
        .toBeInTheDocument();
    });
  });

  test('marks selected category as active', () => {
    const category = NOTE_CATEGORIES[0];

    render(
      <SearchBar {...defaultProps} selectedCategory={category} />
    );

    expect(screen.getByRole('tab', { name: category }))
      .toHaveAttribute('aria-selected', 'true');
  });

  test('calls onCategoryChange when a category is clicked', () => {
    const category = NOTE_CATEGORIES[0];

    render(<SearchBar {...defaultProps} />);

    fireEvent.click(screen.getByRole('tab', { name: category }));

    expect(defaultProps.onCategoryChange).toHaveBeenCalledWith(category);
  });
});