import { lazy, Suspense, useState } from 'react';
import { LanguageProvider, AssistantProvider } from './hooks';
import { Header } from './components/Header';
import { WorldBackground } from './components/WorldBackground';
import { Intro } from './components/Intro';
import { WorldMap } from './components/WorldMap';
import { Signal } from './pages/Signal';
import { Mindset } from './pages/Mindset';
import { Journey } from './pages/Journey';
import { Capabilities } from './pages/Capabilities';
import { Lab } from './pages/Lab';
import { Knowledge } from './pages/Knowledge';
import { Connections } from './pages/Connections';
import { Contact } from './pages/Contact';

// Mr Robot is only needed after the visitor opens it — keep it (and its CSS)
// out of the initial bundle so first paint stays fast on mobile networks.
const Assistant = lazy(() =>
  import('./components/Assistant/Assistant').then((module) => ({ default: module.Assistant })),
);

export default function App() {
  const [replaySignal, setReplaySignal] = useState(0);

  return (
    <LanguageProvider>
      <AssistantProvider>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {/* Single persistent animated background behind every destination. */}
        <WorldBackground />
        <Intro replaySignal={replaySignal} onFinish={() => {}} />
        <Header />
        <main id="main-content">
          <Signal onReplayIntro={() => setReplaySignal((n) => n + 1)} />
          <WorldMap />
          <Mindset />
          <Journey />
          <Capabilities />
          <Lab />
          <Knowledge />
          <Connections />
          <Contact />
        </main>
        <Suspense fallback={null}>
          <Assistant />
        </Suspense>
      </AssistantProvider>
    </LanguageProvider>
  );
}
