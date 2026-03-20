'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppConfig, loadConfig, saveConfig, defaultConfig } from '@/lib/config';

interface ConfigContextType {
  config: AppConfig;
  setConfig: (c: AppConfig) => void;
}

const ConfigContext = createContext<ConfigContextType>({
  config: defaultConfig,
  setConfig: () => {},
});

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfigState] = useState<AppConfig>(defaultConfig);

  useEffect(() => {
    setConfigState(loadConfig());
  }, []);

  const setConfig = (c: AppConfig) => {
    saveConfig(c);
    setConfigState(c);
  };

  return (
    <ConfigContext.Provider value={{ config, setConfig }}>
      {children}
    </ConfigContext.Provider>
  );
}

export const useConfig = () => useContext(ConfigContext);
