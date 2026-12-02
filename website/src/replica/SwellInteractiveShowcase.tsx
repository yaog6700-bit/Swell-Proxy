import { DesktopStage } from './DesktopStage';
import { TourControlsBar, useGuidedTour } from './HeroTour';
import { ClassicDashboardView } from './pages/ClassicDashboardView';
import { ConnectionsView } from './pages/ConnectionsView';
import { LogsView } from './pages/LogsView';
import { PluginsView } from './pages/PluginsView';
import { RoutingView } from './pages/RoutingView';
import { ServersView } from './pages/ServersView';
import { SettingsView } from './pages/SettingsView';
import { TrafficView } from './pages/TrafficView';
import { SwellReplicaProvider, useSwell } from './store';

function ReplicaInner() {
  const { activePage } = useSwell();
  const tour = useGuidedTour();

  return (
    <div>
      <DesktopStage overlayCursor={tour.cursorOverlay}>
        {activePage === 'dashboard' && <ClassicDashboardView />}
        {activePage === 'servers' && <ServersView />}
        {activePage === 'routing' && <RoutingView />}
        {activePage === 'traffic' && <TrafficView />}
        {activePage === 'connections' && <ConnectionsView />}
        {activePage === 'logs' && <LogsView />}
        {activePage === 'plugins' && <PluginsView />}
        {activePage === 'settings' && <SettingsView />}
      </DesktopStage>

      <TourControlsBar
        tourPausedByUser={tour.tourPausedByUser}
        activeChapter={tour.activeChapter}
        activeCaption={tour.activeCaption}
        jumpToChapter={tour.jumpToChapter}
        resumeTour={tour.resumeTour}
      />
    </div>
  );
}

export function SwellInteractiveShowcase() {
  return (
    <SwellReplicaProvider>
      <ReplicaInner />
    </SwellReplicaProvider>
  );
}
