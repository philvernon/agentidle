import { CommandBar } from './components/CommandBar';
import { Feed } from './components/Feed';
import { Fleet } from './components/Fleet';
import { Header } from './components/Header';
import { Shop } from './components/Shop';
import { useGameStore } from './store/gameStore';

function App() {
  const state = useGameStore((s) => s.state);
  const hireAgent = useGameStore((s) => s.hireAgent);
  const acceptContract = useGameStore((s) => s.acceptContract);
  const declineContract = useGameStore((s) => s.declineContract);
  const assignAgent = useGameStore((s) => s.assignAgent);
  const buyInfrastructure = useGameStore((s) => s.buyInfrastructure);
  const runCommand = useGameStore((s) => s.runCommand);

  return (
    <div className="flex h-full flex-col">
      <Header state={state} />
      <main className="grid min-h-0 flex-1 grid-cols-[1fr_1.2fr_0.8fr]">
        <section className="min-h-0 border-r border-[var(--term-border)]">
          <Feed log={state.log} />
        </section>
        <section className="min-h-0 border-r border-[var(--term-border)]">
          <Fleet state={state} onAssign={assignAgent} />
        </section>
        <section className="min-h-0">
          <Shop
            state={state}
            onHire={hireAgent}
            onAccept={acceptContract}
            onDecline={declineContract}
            onBuyInfra={buyInfrastructure}
          />
        </section>
      </main>
      <CommandBar onSubmit={runCommand} />
    </div>
  );
}

export default App;