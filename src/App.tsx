import { lazy, Suspense, useCallback, useState } from 'react';
import { LanguageProvider, AssistantProvider } from './hooks';
import { Header } from './components/Header';
import { WorldBackground } from './components/WorldBackground';
import { Intro } from './components/Intro';
import { WorldMap } from './components/WorldMap';
import { ErrorBoundary } from './components/ErrorBoundary';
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

// The 3D station (Three.js) is heavy — load it only when the visitor asks.
const DigitalWorld = lazy(() =>
  import('./world/DigitalWorld').then((module) => ({ default: module.DigitalWorld })),
);

export default function App() {
  const [replaySignal, setReplaySignal] = useState(0);
  const [worldOpen, setWorldOpen] = useState(false);

  const closeWorld = useCallback(() => setWorldOpen(false), []);

  return (
    <LanguageProvider>
      <AssistantProvider>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {/* Single persistent animated background behind every destination. */}
        <WorldBackground />
        <ErrorBoundary label="intro">
          <Intro
            replaySignal={replaySignal}
            onFinish={() => {}}
            onEnterWorld={() => setWorldOpen(true)}
          />
        </ErrorBoundary>
        <Header />
        <main id="main-content">
          <Signal
            onReplayIntro={() => setReplaySignal((n) => n + 1)}
            onEnterWorld={() => setWorldOpen(true)}
          />
          <WorldMap onExplore3d={() => setWorldOpen(true)} />
          <Mindset />
          <Journey />
          <Capabilities />
          <Lab />
          <Knowledge />
          <Connections />
          <Contact />
        </main>
        <ErrorBoundary label="assistant">
          <Suspense fallback={null}>
            <Assistant />
          </Suspense>
        </ErrorBoundary>
        {worldOpen && (
          <ErrorBoundary label="digital-world">
            <Suspense fallback={null}>
              <DigitalWorld onExit={closeWorld} />
            </Suspense>
          </ErrorBoundary>
        )}
      </AssistantProvider>
    </LanguageProvider>
  );
}
