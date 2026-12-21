import { useState } from 'react';
import { RouterProvider, useRouter } from './hooks/useRouter';
import { ProgressProvider } from './hooks/useProgress';
import { AnnouncerProvider } from './hooks/useAnnouncer';
import { AppHeader } from './components/layout/AppHeader';
import { AppFooter } from './components/layout/AppFooter';
import { GlobalSearchDialog } from './components/layout/GlobalSearchDialog';
import { HomeView } from './views/HomeView';
import { ChapterView } from './views/ChapterView';
import { QuizView } from './views/QuizView';
import { ExercisesView } from './views/ExercisesView';
import { FormulaSheetView } from './views/FormulaSheetView';

function AppShell() {
  const { route } = useRouter();
  const [searchOpenSignal, setSearchOpenSignal] = useState(0);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Aller au contenu principal
      </a>

      <AppHeader onOpenSearch={() => setSearchOpenSignal((n) => n + 1)} />

      <main id="main-content" className="app-main" tabIndex={-1}>
        {route.view === 'home' && <HomeView />}
        {route.view === 'chapter' && <ChapterView slug={route.slug} />}
        {route.view === 'quiz' && <QuizView />}
        {route.view === 'exercises' && <ExercisesView />}
        {route.view === 'formulaire' && <FormulaSheetView />}
      </main>

      <AppFooter />

      <GlobalSearchDialog openSignal={searchOpenSignal} />
    </div>
  );
}

export function App() {
  return (
    <AnnouncerProvider>
      <ProgressProvider>
        <RouterProvider>
          <AppShell />
        </RouterProvider>
      </ProgressProvider>
    </AnnouncerProvider>
  );
}

export default App;
