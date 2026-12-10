import { PromptBox } from './components/PromptBox';
import { RightPanel } from './components/RightPanel';
import { Transcript } from './components/Transcript';
import { useGameStore } from './store/gameStore';

function App() {
  const state = useGameStore((s) => s.state);
  const hireAgent = useGameStore((s) => s.hireAgent);
  const acceptContract = useGameStore((s) => s.acceptContract);
  const declineContract = useGameStore((s) => s.declineContract);
  const assignAgent = useGameStore((s) => s.assignAgent);
  const buyInfrastructure = useGameStore((s) => s.buyInfrastructure);

  return (
    <div className="flex h-full">
      <main className="flex min-w-0 flex-1 flex-col">
        <Transcript state={state} />
        <PromptBox state={state} onAccept={acceptContract} onDecline={declineContract} />
      </main>
      <RightPanel
        state={state}
        onHire={hireAgent}
        onAssign={assignAgent}
        onBuyInfra={buyInfrastructure}
      />
    </div>
  );
}

export default App;