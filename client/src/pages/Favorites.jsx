import { Star } from 'lucide-react';
import { NotesBrowser } from '../components/NotesBrowser';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useNotes } from '../context/useNotes';

export function Favorites() {
  const { favoriteNotes, isLoading } = useNotes();

  return (
    <WorkspaceLayout title="Favorites">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E293B]">
            Favorites
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Important references and pinned notes marked with a star.
          </p>
        </div>
      </div>

      <NotesBrowser
        notes={favoriteNotes}
        isLoading={isLoading}
        emptyIcon={<Star className="w-6 h-6" />}
        emptyTitle="No favorite notes yet"
        filteredEmptyTitle="No matching favorite notes"
        emptyDescription="Click the star icon on any note card to keep your key references right here."
        filteredEmptyDescription="Try clearing your search or category filter."
        emptyActionLabel="Browse All Notes"
        filteredEmptyActionLabel="Reset Filters"
        emptyActionPath="/notes"
        skeletonCount={2}
        countLabel="favorite"
      />
    </WorkspaceLayout>
  );
}
