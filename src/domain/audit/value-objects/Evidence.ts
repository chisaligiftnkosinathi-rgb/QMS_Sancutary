/**
 * Value Object representing a piece of verifiable evidence.
 */
export class Evidence {
  public readonly id: string;
  public readonly type: 'document' | 'photograph' | 'log' | 'interview' | 'other';
  public readonly source: string;
  public readonly uri: string;
  public readonly capturedBy: string;
  public readonly capturedAt: number;
  public readonly hash: string;
  public readonly description: string;

  constructor(props: {
    id: string;
    type: 'document' | 'photograph' | 'log' | 'interview' | 'other';
    source: string;
    uri: string;
    capturedBy: string;
    capturedAt: number;
    hash: string;
    description: string;
  }) {
    this.id = props.id;
    this.type = props.type;
    this.source = props.source;
    this.uri = props.uri;
    this.capturedBy = props.capturedBy;
    this.capturedAt = props.capturedAt;
    this.hash = props.hash;
    this.description = props.description;
  }
}
