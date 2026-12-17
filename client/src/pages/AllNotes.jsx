import { FileText, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NotesBrowser } from '../components/NotesBrowser';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useNotes } from '../context/useNotes';

export function AllNotes() {
  const { activeNotes, isLoading } = useNotes();
  const navigate = useNavigate();

  return (
    <WorkspaceLayout title="All Notes">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E293B]">
            All Notes
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Browse, search, and organize every note across your categories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/notes/new')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#6366F1] hover:bg-indigo-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Note</span>
        </button>
      </div>

      <NotesBrowser
        notes={activeNotes}
        isLoading={isLoading}
        emptyIcon={<FileText className="w-6 h-6" />}
        emptyTitle="No notes created yet"
        filteredEmptyTitle="No notes match your filter"
        emptyDescription="Start writing your first note using the rich text editor."
        filteredEmptyDescription="Try clearing your search or selecting All categories."
        emptyActionLabel="Create New Note"
        filteredEmptyActionLabel="Reset Filters"
        emptyActionPath="/notes/new"
      />
    </WorkspaceLayout>
  );
}
