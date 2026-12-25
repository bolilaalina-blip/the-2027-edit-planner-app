import { Button } from '@/components/ui';
import { isApple, isInstalled, useApp } from '@/state/app';

const STEPS = ['Tap the Share button in Safari', 'Choose Add to Home Screen', 'Open the planner from its new icon'];

export function AppleSteps() {
  return <ol className="mt-2 list-decimal space-y-1 pl-5 marker:font-semibold marker:text-accent">{STEPS.map((s) => <li key={s}>{s}</li>)}</ol>;
}

export function HomeScreenPanel() {
  const { offline, refresh, install } = useApp();
  const installed = isInstalled();
  return (
    <div className="max-w-[60ch]">
      {installed ? <p>The planner is on your home screen.</p> : install ? (
        <><p>Give the planner its own icon and open it like any other app.</p><Button className="mt-3" onClick={install}>Install the planner</Button></>
      ) : isApple() ? (
        <><p>Give the planner its own icon:</p><AppleSteps /><p className="mt-3 text-[15px] text-muted">The planner on your home screen keeps its own pages. If you have already written here, save a backup first and restore it there.</p></>
      ) : <p>Look for Install or Add to Home Screen in your browser’s menu. The planner gets its own icon and opens like any other app.</p>}
      {offline && <p className="mt-3 text-[15px] text-muted">Ready to open without the internet.</p>}
      {refresh && <div className="mt-3 flex flex-wrap items-center gap-3"><Button variant="outline" onClick={refresh}>Open the updated planner</Button><span className="text-[15px] text-muted">Your pages stay as they are.</span></div>}
    </div>
  );
}
