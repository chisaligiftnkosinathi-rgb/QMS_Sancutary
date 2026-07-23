/**
 * Value Object representing a factual observation during an audit.
 * Distinguishes facts from interpretation (Findings).
 */
export class Observation {
  public readonly fact: string;
  public readonly context: string;
  public readonly observedAt: number;

  constructor(props: {
    fact: string;
    context: string;
    observedAt: number;
  }) {
    this.fact = props.fact;
    this.context = props.context;
    this.observedAt = props.observedAt;
  }
}
