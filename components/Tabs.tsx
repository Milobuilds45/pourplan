import React from 'react';

interface TabProps {
  title: string;
  children: React.ReactNode;
}

// Tab component is a simple wrapper to identify tab content and title.
export const Tab: React.FC<TabProps> = ({ children }) => <>{children}</>;

interface TabsProps {
  children: React.ReactElement<TabProps> | React.ReactElement<TabProps>[];
  activeTab: number;
  onTabChange: (index: number) => void;
}

export const Tabs: React.FC<TabsProps> = ({ children, activeTab, onTabChange }) => {
  const childArray = React.Children.toArray(children) as React.ReactElement<TabProps>[];
  
  if (childArray.length === 0) {
    return null;
  }

  const handleTabClick = (index: number) => {
    if (index < childArray.length) {
      onTabChange(index);
    }
  }

  // If activeTab is out of bounds (e.g., after a tab is removed), reset to 0
  const currentActiveTab = activeTab < childArray.length ? activeTab : 0;

  return (
    <div>
      <div className="border-b border-neon-border">
        <nav className="-mb-px flex space-x-4" aria-label="Tabs">
          {childArray.map((child, index) => (
            <button
              key={child.props.title}
              onClick={() => handleTabClick(index)}
              className={`${
                currentActiveTab === index
                  ? 'border-neon-cyan text-neon-cyan'
                  : 'border-transparent text-neon-muted hover:text-white hover:border-neon-border'
              } whitespace-nowrap py-3 px-1 border-b-2 font-bold text-sm transition-colors focus:outline-none`}
              aria-current={currentActiveTab === index ? 'page' : undefined}
            >
              {child.props.title}
            </button>
          ))}
        </nav>
      </div>
      <div className="pt-6">
        {childArray[currentActiveTab]}
      </div>
    </div>
  );
};