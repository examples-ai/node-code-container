export interface Middleware<TRuntime> {
  process(
    context: ExecutionContext<TRuntime>
  ): Promise<ExecutionContext<TRuntime>>;
}

export interface ExecutionContext<TRuntime> {
  code: string;
  filename: string;
  runtime: TRuntime;
  metadata: Record<string, any>;
}
