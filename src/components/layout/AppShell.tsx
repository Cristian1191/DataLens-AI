import React from 'react';

interface AppShellProps {
  leftSidebar: React.ReactNode;
  topbar?: React.ReactNode;
  reportCanvas: React.ReactNode;
  bottomConsole?: React.ReactNode;
  rightAgentPanel?: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  leftSidebar,
  topbar,
  reportCanvas,
  bottomConsole,
  rightAgentPanel,
}) => {
  return (
    <div className="h-screen w-screen overflow-hidden flex bg-background text-foreground font-sans">
      {leftSidebar}

      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
        {topbar}

        <div className="flex-1 min-h-0 flex overflow-hidden">
          {reportCanvas}
          {rightAgentPanel}
        </div>

        {bottomConsole}
      </div>
    </div>
  );
};
