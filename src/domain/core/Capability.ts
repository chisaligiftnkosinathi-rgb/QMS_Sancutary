import { Command } from './Command';

/**
 * Standardized result returned by all Capabilities.
 */
export interface CapabilityResult {
  success: boolean;
  aggregateId?: string;
  events: any[]; // In a strict setup, use CanonicalEvent[]
  warnings: string[];
  errors: Error[];
  telemetry: any;
}

/**
 * AXIONYX Capability Contract
 * 
 * Every capability must adhere to this standard execution model.
 * It defines what intent (Command) it receives, validates policies,
 * applies state transitions to an Aggregate Root, and emits Canonical Events.
 */
export interface Capability<TCommandPayload> {
  execute(command: Command<TCommandPayload>): Promise<CapabilityResult>;
}
