import type React from 'react';
import { createContext, useContext } from 'react';
import useSWR from 'swr';
import { NodeContainer } from '../../node-container.js';

interface NodeContainerContextValue {
  webContainer: NodeContainer | null;
  isLoading: boolean;
  error: Error | null;
}

interface NodeContainerProviderProps {
  children: React.ReactNode;
}

const NodeContainerContext = createContext<NodeContainerContextValue | null>(
  null
);

export const useNodeContainer = (): NodeContainerContextValue => {
  const context = useContext(NodeContainerContext);
  if (!context) {
    throw new Error(
      'useNodeContainer must be used within a NodeContainerProvider'
    );
  }
  return context;
};

export const NodeContainerProvider: React.FC<NodeContainerProviderProps> = ({
  children,
}) => {
  const {
    data: webContainer,
    error,
    isLoading,
  } = useSWR('node-runtime', () => NodeContainer.boot(), {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
  });

  const contextValue: NodeContainerContextValue = {
    webContainer: webContainer || null,
    isLoading,
    error: error || null,
  };

  return (
    <NodeContainerContext.Provider value={contextValue}>
      {children}
    </NodeContainerContext.Provider>
  );
};
