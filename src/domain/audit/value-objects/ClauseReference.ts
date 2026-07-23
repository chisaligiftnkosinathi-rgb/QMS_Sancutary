/**
 * Value Object representing a standard or clause reference.
 */
export class ClauseReference {
  public readonly standard: string;
  public readonly version: string;
  public readonly clause: string;
  public readonly title: string;

  constructor(props: {
    standard: string;
    version: string;
    clause: string;
    title: string;
  }) {
    this.standard = props.standard;
    this.version = props.version;
    this.clause = props.clause;
    this.title = props.title;
  }
}
