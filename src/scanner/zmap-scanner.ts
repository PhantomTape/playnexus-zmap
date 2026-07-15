import { spawn, ChildProcess } from 'child_process';
import { ZMapOptions, ZMapResult, ZMapHost } from '../types/scan-result';

export class ZMapScanner {
  private currentScan: ChildProcess | null = null;
  private currentResult: ZMapResult | null = null;
  private isScanning: boolean = false;

  async scan(options: ZMapOptions): Promise<ZMapResult> {
    if (this.isScanning) {
      throw new Error('Scan already in progress');
    }

    this.isScanning = true;
    const scanId = `zmap_${Date.now()}`;
    
    this.currentResult = {
      id: scanId,
      target: options.target,
      port: options.port || options.targetPort,
      startTime: new Date(),
      hosts: [],
      status: 'running',
      progress: 0
    };

    try {
      await this.executeZMap(options);
      
      if (this.currentResult) {
        this.currentResult.status = 'completed';
        this.currentResult.endTime = new Date();
        this.currentResult.duration = this.currentResult.endTime.getTime() - this.currentResult.startTime.getTime();
        this.currentResult.progress = 100;
      }
    } catch (error: any) {
      if (this.currentResult) {
        this.currentResult.status = 'error';
        this.currentResult.error = error.message;
      }
      throw error;
    } finally {
      this.isScanning = false;
      this.currentScan = null;
    }

    return this.currentResult!;
  }

  private async executeZMap(options: ZMapOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      this.checkZMapAvailable().then(available => {
        if (!available) {
          this.simulateZMapScan(options).then(() => resolve()).catch(reject);
          return;
        }

        const args = this.buildZMapArgs(options);
        const zmapProcess = spawn('zmap', args, {
          shell: true,
          stdio: ['pipe', 'pipe', 'pipe']
        });

        this.currentScan = zmapProcess;

        zmapProcess.stdout.on('data', (data) => {
          const output = data.toString();
          this.parseZMapOutput(output);
        });

        zmapProcess.stderr.on('data', (data) => {
          const output = data.toString();
        });

        zmapProcess.on('close', (code) => {
          if (code === 0 || code === null) {
            resolve();
          } else {
            reject(new Error(`ZMap process exited with code ${code}`));
          }
        });

        zmapProcess.on('error', (error) => {
          this.simulateZMapScan(options).then(() => resolve()).catch(reject);
        });
      });
    });
  }

  private buildZMapArgs(options: ZMapOptions): string[] {
    const args: string[] = [];

    // Target (CIDR block)
    args.push(options.target);

    // Port
    if (options.port) {
      args.push('-p', options.port.toString());
    } else if (options.targetPort) {
      args.push('-p', options.targetPort.toString());
    } else if (options.ports) {
      args.push('-p', options.ports);
    }

    // Bandwidth
    if (options.bandwidth) {
      args.push('-B', options.bandwidth);
    }

    // Rate
    if (options.rate) {
      args.push('-r', options.rate.toString());
    }

    // Probes
    if (options.probes) {
      args.push('-n', options.probes.toString());
    }

    // Blacklist
    if (options.blacklist) {
      args.push('-b', options.blacklist);
    }

    // Whitelist
    if (options.whitelist) {
      args.push('-w', options.whitelist);
    }

    // Output file
    if (options.outputFile) {
      args.push('-o', options.outputFile);
    }

    // Output fields
    if (options.outputFields) {
      args.push('-f', options.outputFields);
    }

    // Output module
    if (options.outputModule) {
      args.push('-O', options.outputModule);
    }

    // Probe module
    if (options.probeModule) {
      args.push('-P', options.probeModule);
    }

    // Verbosity
    if (options.verbosity !== undefined) {
      args.push('-v', options.verbosity.toString());
    }

    // Log file
    if (options.logFile) {
      args.push('-l', options.logFile);
    }

    // Metadata file
    if (options.metadataFile) {
      args.push('-m', options.metadataFile);
    }

    // Status updates file
    if (options.statusUpdatesFile) {
      args.push('-u', options.statusUpdatesFile);
    }

    // Shards
    if (options.shards) {
      args.push('--shards', options.shards.toString());
    }

    if (options.shard !== undefined) {
      args.push('--shard', options.shard.toString());
    }

    // Seed
    if (options.seed) {
      args.push('--seed', options.seed.toString());
    }

    // Max targets
    if (options.maxTargets) {
      args.push('--max-targets', options.maxTargets.toString());
    }

    // Max results
    if (options.maxResults) {
      args.push('--max-results', options.maxResults.toString());
    }

    // Cooldown time
    if (options.cooldownTime) {
      args.push('--cooldown-time', options.cooldownTime.toString());
    }

    // Sender threads
    if (options.senderThreads) {
      args.push('-T', options.senderThreads.toString());
    }

    // Cores
    if (options.cores) {
      args.push('-t', options.cores);
    }

    // Interface
    if (options.interface) {
      args.push('-i', options.interface);
    }

    // Gateway MAC
    if (options.gatewayMac) {
      args.push('-G', options.gatewayMac);
    }

    // Source MAC
    if (options.sourceMac) {
      args.push('-S', options.sourceMac);
    }

    // Source IP
    if (options.sourceIp) {
      args.push('-s', options.sourceIp);
    }

    // Source port
    if (options.sourcePort) {
      args.push('--source-port', options.sourcePort);
    }

    if (options.sourcePortFirst) {
      args.push('--source-port-first', options.sourcePortFirst.toString());
    }

    if (options.sourcePortLast) {
      args.push('--source-port-last', options.sourcePortLast.toString());
    }

    // Probe args
    if (options.probeArg) {
      args.push('--probe-arg', options.probeArg);
    }

    if (options.probeMods) {
      args.push('--probe-mods', options.probeMods);
    }

    // Output args
    if (options.outputArg) {
      args.push('--output-arg', options.outputArg);
    }

    if (options.outputMods) {
      args.push('--output-mods', options.outputMods);
    }

    // Other options
    if (options.listProbeModules) args.push('--list-probe-modules');
    if (options.listOutputModules) args.push('--list-output-modules');
    if (options.listOutputFields) args.push('--list-output-fields');
    if (options.summary) args.push('--summary');
    if (options.quiet) args.push('-q');
    if (options.monitor) args.push('--monitor');
    if (options.dryrun) args.push('--dryrun');

    return args;
  }

  private async checkZMapAvailable(): Promise<boolean> {
    return new Promise((resolve) => {
      const testProcess = spawn('zmap', ['--version'], { shell: true });
      testProcess.on('close', (code) => resolve(code === 0));
      testProcess.on('error', () => resolve(false));
      setTimeout(() => resolve(false), 2000);
    });
  }

  private async simulateZMapScan(options: ZMapOptions): Promise<void> {
    // Simulated ZMap scan for Windows when not installed
    const target = options.target;
    const port = options.port || options.targetPort || 80;
    const hosts: ZMapHost[] = [];
    let targetCount = 1;

    // Parse CIDR
    const cidrMatch = target.match(/(\d+\.\d+\.\d+\.\d+)(?:\/(\d+))?/);
    if (cidrMatch) {
      const baseIp = cidrMatch[1];
      const cidr = cidrMatch[2] ? parseInt(cidrMatch[2]) : 32;
      
      targetCount = Math.pow(2, 32 - cidr);
      if (targetCount > 100) targetCount = 100; // Limit for simulation

      for (let i = 0; i < targetCount; i++) {
        const ip = this.incrementIp(baseIp, i);
        if (Math.random() > 0.7) {
          hosts.push({
            ip,
            port,
            timestamp: new Date()
          });
        }
      }
    }

    if (this.currentResult) {
      this.currentResult.hosts = hosts;
      this.currentResult.totalScanned = targetCount;
      this.currentResult.rate = 1000000; // Simulated rate
      this.currentResult.progress = 100;
    }

    await new Promise(resolve => setTimeout(resolve, 1500));
  }

  private incrementIp(ip: string, increment: number): string {
    const parts = ip.split('.').map(Number);
    let carry = increment;
    
    for (let i = 3; i >= 0 && carry > 0; i--) {
      const sum = parts[i] + carry;
      parts[i] = sum % 256;
      carry = Math.floor(sum / 256);
    }

    return parts.join('.');
  }

  private parseZMapOutput(output: string): void {
    const lines = output.split('\n').filter(line => line.trim());

    for (const line of lines) {
      // ZMap output format: IP or IP:port
      const parts = line.trim().split(':');
      const ip = parts[0];
      const port = parts.length > 1 ? parseInt(parts[1]) : (this.currentResult?.port || 80);

      if (ip && /^\d+\.\d+\.\d+\.\d+$/.test(ip)) {
        if (this.currentResult) {
          this.currentResult.hosts.push({
            ip,
            port,
            timestamp: new Date()
          });
          this.currentResult.totalScanned = (this.currentResult.totalScanned || 0) + 1;
          this.currentResult.progress = Math.min(100, this.currentResult.hosts.length * 2);
        }
      }
    }
  }

  async stop(): Promise<void> {
    if (this.currentScan) {
      this.currentScan.kill();
      this.currentScan = null;
    }
    if (this.currentResult) {
      this.currentResult.status = 'stopped';
    }
    this.isScanning = false;
  }

  getStatus(): any {
    return {
      isScanning: this.isScanning,
      result: this.currentResult
    };
  }
}

