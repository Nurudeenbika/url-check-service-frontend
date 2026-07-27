import { JobForm } from './components/JobForm';
import { JobList } from './components/JobList';
import { JobDetail } from './components/JobDetail';
import './App.css';

export function App(): JSX.Element {
  return (
    <div className="app">
      <header className="app__header">
        <div className="app__brand">
          <span className="app__brand-mark" aria-hidden="true" />
          <div>
            <h1 className="app__title">URL Check Service</h1>
            <p className="app__subtitle">Submit URLs, watch them get checked, cancel anytime.</p>
          </div>
        </div>
      </header>

      <main className="app__body">
        <aside className="app__sidebar">
          <JobForm />
          <JobList />
        </aside>
        <section className="app__main">
          <JobDetail />
        </section>
      </main>
    </div>
  );
}
