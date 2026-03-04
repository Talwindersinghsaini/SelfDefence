import React, { useEffect, useMemo } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout';
import { useAuthStore } from '../../stores/authStore.js';
import { useDashboardStore } from '../../stores/dashboardStore.js';
import TopBar from './TopBar.jsx';
import SettingsPanel from './SettingsPanel.jsx';
import AIChatSidebar from '../ai/AIChatSidebar.jsx';
import FinancialPanel from '../panels/FinancialPanel.jsx';
import CareerPanel from '../panels/CareerPanel.jsx';
import ImmigrationPanel from '../panels/ImmigrationPanel.jsx';
import VenturesPanel from '../panels/VenturesPanel.jsx';
import HealthPanel from '../panels/HealthPanel.jsx';
import NetworkPanel from '../panels/NetworkPanel.jsx';
import MarketPanel from '../panels/MarketPanel.jsx';
import DocumentsPanel from '../panels/DocumentsPanel.jsx';

const ResponsiveGridLayout = WidthProvider(Responsive);

const PANEL_COMPONENTS = {
  financial: FinancialPanel,
  career: CareerPanel,
  immigration: ImmigrationPanel,
  ventures: VenturesPanel,
  health: HealthPanel,
  network: NetworkPanel,
  market: MarketPanel,
  documents: DocumentsPanel,
};

const DEFAULT_LAYOUTS = {
  financial: { w: 6, h: 8, minW: 4, minH: 5 },
  career: { w: 6, h: 8, minW: 4, minH: 5 },
  immigration: { w: 4, h: 7, minW: 3, minH: 4 },
  ventures: { w: 4, h: 7, minW: 3, minH: 4 },
  health: { w: 4, h: 7, minW: 3, minH: 4 },
  network: { w: 6, h: 7, minW: 4, minH: 4 },
  market: { w: 6, h: 7, minW: 4, minH: 4 },
  documents: { w: 4, h: 6, minW: 3, minH: 4 },
};

function generateLayout(panels) {
  let x = 0, y = 0;
  return panels.map((id) => {
    const def = DEFAULT_LAYOUTS[id] || { w: 4, h: 6, minW: 3, minH: 4 };
    const item = { i: id, x: x, y: y, ...def };
    x += def.w;
    if (x >= 12) { x = 0; y += def.h; }
    return item;
  });
}

export default function Shell() {
  const { user } = useAuthStore();
  const { fetchSummary, aiOpen } = useDashboardStore();

  useEffect(() => {
    fetchSummary();
    const interval = setInterval(fetchSummary, 60000);
    return () => clearInterval(interval);
  }, [fetchSummary]);

  const activePanels = user?.active_panels || [];
  const layout = useMemo(() => generateLayout(activePanels), [activePanels]);

  return (
    <div className="h-screen flex flex-col bg-pds-bg overflow-hidden">
      <div className="scanline-overlay" />
      <TopBar />
      <div className={`flex-1 overflow-y-auto p-4 transition-all ${aiOpen ? 'mr-96' : ''}`}>
        <ResponsiveGridLayout
          className="layout"
          layouts={{ lg: layout, md: layout }}
          breakpoints={{ lg: 1200, md: 768, sm: 480 }}
          cols={{ lg: 12, md: 8, sm: 4 }}
          rowHeight={40}
          isDraggable
          isResizable
          draggableHandle=".panel-header"
          compactType="vertical"
        >
          {activePanels.map((panelId, index) => {
            const Component = PANEL_COMPONENTS[panelId];
            if (!Component) return null;
            return (
              <div key={panelId} style={{ animationDelay: `${index * 50}ms` }} className="animate-fade-in">
                <Component />
              </div>
            );
          })}
        </ResponsiveGridLayout>
      </div>
      <AIChatSidebar />
      <SettingsPanel />
    </div>
  );
}
