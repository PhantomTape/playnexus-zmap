export interface ZMapResult {
  id: string;
  target: string;
  port?: number;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  hosts: ZMapHost[];
  status: 'running' | 'completed' | 'stopped' | 'error';
  progress: number;
  totalScanned?: number;
  rate?: number;
  error?: string;
}

export interface ZMapHost {
  ip: string;
  port: number;
  timestamp: Date;
  response?: string;
}

export interface ZMapOptions {
  target: string;
  port?: number;
  ports?: string;
  bandwidth?: string;
  rate?: number;
  probes?: number;
  blacklist?: string;
  whitelist?: string;
  outputFile?: string;
  outputFields?: string;
  outputModule?: string;
  probeModule?: string;
  listProbeModules?: boolean;
  listOutputModules?: boolean;
  listOutputFields?: boolean;
  verbosity?: number;
  logFile?: string;
  metadataFile?: string;
  statusUpdatesFile?: string;
  summary?: boolean;
  quiet?: boolean;
  monitor?: boolean;
  shards?: number;
  shard?: number;
  seed?: number;
  maxTargets?: number;
  maxResults?: number;
  cooldownTime?: number;
  senderThreads?: number;
  cores?: string;
  interface?: string;
  gatewayMac?: string;
  sourceMac?: string;
  sourceIp?: string;
  sourcePort?: string;
  sourcePortFirst?: number;
  sourcePortLast?: number;
  targetPort?: number;
  probeArg?: string;
  probeMods?: string;
  outputArg?: string;
  outputMods?: string;
  dryrun?: boolean;
}

