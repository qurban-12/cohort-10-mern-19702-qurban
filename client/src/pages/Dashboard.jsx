import { Clock, FileText, Plus, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NotesBrowser } from '../components/NotesBrowser';
import { StatsCard } from '../components/StatsCard';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useAuth } from '../context/useAuth';
import { useNotes } from '../context/useNotes';

export function Dashboard() {
  const { user } = useAuth();
  const { activeNotes, stats, isLoading } = useNotes();
  const navigate = useNavigate();

  const firstName = user?.fullName.split(' ')[0] || 'there';

  return (
    <WorkspaceLayout title="Dashboard">
      {/* Welcome Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Here is an overview of your notes, starred references, and recent updates.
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
      </section>

      {/* Notes Statistics */}
      <section
        aria-label="Notes statistics"
        className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <StatsCard
          label="Total Notes"
          value={stats.total}
          helperText="Active notes in workspace"
          icon={<FileText className="w-5 h-5" />}
          accent="primary"
        />
        <StatsCard
          label="Favorites"
          value={stats.favorites}
          helperText="Starred for quick access"
          icon={<Star className="w-5 h-5" />}
          accent="amber"
        />
        <StatsCard
          label="Recently Updated"
          value={stats.recentlyUpdated}
          helperText="Edited within the last 7 days"
          icon={<Clock className="w-5 h-5" />}
          accent="slate"
        />
      </section>

      {/* Search, Filter & Notes Grid */}
      <section className="mt-8 space-y-5">
        <NotesBrowser
          notes={activeNotes}
          isLoading={isLoading}
          countHeading="Your Notes"
          countLabel="note"
          countPosition="afterSearch"
          emptyTitle="No notes in your workspace yet"
          filteredEmptyTitle="No matching notes found"
          emptyDescription="Capture your first idea, meeting summary, or study guide to get started."
          filteredEmptyDescription="Try adjusting your search keywords or switching the selected category filter."
          emptyActionLabel="Create New Note"
          filteredEmptyActionLabel="Clear Filters"
          emptyActionPath="/notes/new"
        />
      </section>
    </WorkspaceLayout>
  );
}
