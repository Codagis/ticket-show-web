import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@ticketshow/utils', '@ticketshow/ui', '@ticketshow/api', '@ticketshow/auth', '@ticketshow/mapa-lugares'],
};

export default config;
