import React, { useState } from 'react';
import { LiveMonitorModal } from './components/LiveMonitorModal';
import { PuzzleBoard } from './components/PuzzleBoard';
import { StageView } from './components/StageView';
import { TeamBudgetModal } from './components/TeamBudgetModal';
import { TransportModal } from './components/TransportModal';
import { VictoryModal } from './components/VictoryModal';
import { GameProvider, useGame } from './context/GameContext';
import { STAGES } from './data/stages';

const AppContent: React.FC = () => {
  const { activeTeam } = useGame();
  const [activeStageId, setActiveStageId] = useState<string | null>(null);
  const [showTransportModal, setShowTransportModal] = useState(false);
  const [showTeamBudgetModal, setShowTeamBudgetModal] = useState(false);
  const [showLiveMonitorModal, setShowLiveMonitorModal] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);

  const activeStage = activeStageId
    ? STAGES.find((s) => s.id === activeStageId) ?? null
    : null;

  return (
    <main className="min-h-screen w-full bg-[#FDF8EE] text-[#1C1917] overflow-x-hidden">
      {activeStage ? (
        <StageView
          stage={activeStage}
          onBack={() => setActiveStageId(null)}
          onGameVictory={() => {
            setActiveStageId(null);
            setShowVictoryModal(true);
          }}
        />
      ) : (
        <PuzzleBoard
          onSelectStage={(id) => setActiveStageId(id)}
          onOpenTransport={() => setShowTransportModal(true)}
          onOpenTeamBudget={() => setShowTeamBudgetModal(true)}
          onOpenLiveMonitor={() => setShowLiveMonitorModal(true)}
          onOpenVictory={() => setShowVictoryModal(true)}
        />
      )}

      <TransportModal
        isOpen={showTransportModal}
        onClose={() => setShowTransportModal(false)}
      />

      <TeamBudgetModal
        isOpen={showTeamBudgetModal}
        onClose={() => setShowTeamBudgetModal(false)}
      />

      <LiveMonitorModal
        isOpen={showLiveMonitorModal}
        onClose={() => setShowLiveMonitorModal(false)}
      />

      <VictoryModal
        isOpen={showVictoryModal}
        completedAt={activeTeam.completedAt}
        onClose={() => setShowVictoryModal(false)}
      />
    </main>
  );
};

export function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}

export default App;
