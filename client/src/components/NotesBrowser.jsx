import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { EmptyState } from './EmptyState';
import { NoteCard } from './NoteCard';
import { SearchBar } from './SearchBar';
import { useNotes } from '../context/useNotes';

export function NotesBrowser({
  notes,
  isLoading,
  emptyIcon,
  emptyTitle,
  filteredEmptyTitle,
  emptyDescription,
  filteredEmptyDescription,
  emptyActionLabel,
  filteredEmptyActionLabel,
  emptyActionPath,
  skeletonCount = 3,
  countHeading,
  countLabel,
  countPosition = 'beforeSearch',
}) {
  const {
    viewMode,
    setViewMode,
    toggleFavorite,
    softDeleteNote,
    filterAndSortNotes,
  } = useNotes();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortField, setSortField] = useState('updatedAt');
  const [sortDirection, setSortDirection] = useState('desc');

  const visibleNotes = useMemo(
    () => filterAndSortNotes(notes, {
      searchQuery,
      category: selectedCategory,
      sortField,
      sortDirection,
    }),
    [notes, filterAndSortNotes, searchQuery, selectedCategory, sortField, sortDirection]
  );

  const hasFilters = Boolean(searchQuery) || selectedCategory !== 'All';
  const countText = countLabel
    ? `${visibleNotes.length} ${visibleNotes.length === 1 ? countLabel : `${countLabel}s`}`
    : null;

  const countHeader = countText && (
    <div className="flex items-baseline justify-between gap-4">
      {countHeading && (
        <h3 className="font-display text-lg font-semibold text-[#1E293B]">
          {countHeading}
        </h3>
      )}
      <span className="text-xs text-[#64748B] font-mono tabular-nums">
        {countText}
      </span>
    </div>
  );

  const handleToggleFavorite = (noteId) => {
    void toggleFavorite(noteId).catch((error) => {
      toast.error(error instanceof Error ? error.message : 'Unable to update favorite.');
    });
  };

  const handleSoftDelete = (noteId) => {
    void softDeleteNote(noteId).catch((error) => {
      toast.error(error instanceof Error ? error.message : 'Unable to delete note.');
    });
  };

  const handleEmptyAction = () => {
    if (hasFilters) {
      setSearchQuery('');
      setSelectedCategory('All');
    } else if (emptyActionPath) {
      void navigate(emptyActionPath);
    }
  };

  return (
    <>
      {countPosition === 'beforeSearch' && countHeader}
      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        sortField={sortField}
        onSortFieldChange={setSortField}
        sortDirection={sortDirection}
        onSortDirectionToggle={() =>
          setSortDirection((previous) => (previous === 'desc' ? 'asc' : 'desc'))
        }
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
      {countPosition === 'afterSearch' && countHeader}

      <div className="mt-6">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: skeletonCount }, (_, index) => (
              <div
                key={index}
                className="h-48 bg-white border border-slate-200 rounded-xl p-5 animate-pulse"
              />
            ))}
          </div>
        ) : visibleNotes.length === 0 ? (
          <EmptyState
            icon={emptyIcon}
            title={hasFilters ? filteredEmptyTitle : emptyTitle}
            description={hasFilters ? filteredEmptyDescription : emptyDescription}
            actionLabel={hasFilters ? filteredEmptyActionLabel : emptyActionLabel}
            onAction={handleEmptyAction}
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                viewMode="grid"
                onOpen={(id) => void navigate(`/notes/${id}`)}
                onEdit={(id) => void navigate(`/notes/${id}`)}
                onToggleFavorite={handleToggleFavorite}
                onDelete={handleSoftDelete}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {visibleNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                viewMode="list"
                onOpen={(id) => void navigate(`/notes/${id}`)}
                onEdit={(id) => void navigate(`/notes/${id}`)}
                onToggleFavorite={handleToggleFavorite}
                onDelete={handleSoftDelete}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}