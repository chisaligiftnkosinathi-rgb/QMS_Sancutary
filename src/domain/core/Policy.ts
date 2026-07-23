export interface PolicyResult {
  isAllowed: boolean;
  reason?: string;
}

/**
 * Represents a discrete business rule or domain policy.
 * Evaluates a command (and optionally an existing aggregate) to determine if the intent is permitted.
 */
export interface Policy<TCommandPayload, TAggregate = any> {
  evaluate(command: TCommandPayload, aggregate?: TAggregate): PolicyResult;
}
