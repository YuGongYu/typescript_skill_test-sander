interface LoadingStateProps {
  message?: string;
}

export function LoadingState({
  message = 'Loading sentiment analysis data...',
}: LoadingStateProps) {
  return (
    <div className="px-4 lg:px-6">
      <div className="rounded-lg border">
        <div className="h-96 flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="text-muted-foreground">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ErrorStateProps {
  error: Error | unknown;
  title?: string;
}

export function ErrorState({ error, title = 'Error Loading Data' }: ErrorStateProps) {
  return (
    <div className="px-4 lg:px-6">
      <div className="rounded-lg border border-destructive bg-destructive/5">
        <div className="h-96 flex items-center justify-center">
          <div className="text-center space-y-3">
            <h3 className="text-lg font-semibold text-destructive">{title}</h3>
            <p className="text-muted-foreground max-w-md">
              {error instanceof Error ? error.message : 'An error occurred while loading data'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
