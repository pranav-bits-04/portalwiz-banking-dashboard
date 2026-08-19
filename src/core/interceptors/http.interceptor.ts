/**
 * Angular-equivalent HttpInterceptorFn
 * Centralizes request modification, error handling, status transformations, and latency injection.
 */

export interface HttpInterceptorConfig {
  simulatedLatencyMs: number;
  simulate500Error: boolean;
}

class HttpInterceptorState {
  private config: HttpInterceptorConfig = {
    simulatedLatencyMs: 0,
    simulate500Error: false,
  };

  private listeners: Array<(config: HttpInterceptorConfig) => void> = [];

  getConfig(): HttpInterceptorConfig {
    return { ...this.config };
  }

  setLatency(ms: number) {
    this.config.simulatedLatencyMs = Math.max(0, ms);
    this.notify();
  }

  setSimulate500Error(simulate: boolean) {
    this.config.simulate500Error = simulate;
    this.notify();
  }

  subscribe(fn: (config: HttpInterceptorConfig) => void) {
    this.listeners.push(fn);
    return () => {
      const idx = this.listeners.indexOf(fn);
      if (idx !== -1) this.listeners.splice(idx, 1);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.config));
  }
}

export const httpInterceptorState = new HttpInterceptorState();
