import { Button } from '@/components/ui/button';

interface ErrorStateProps {
    title?: string;
    message?: string;
    onRetry?: () => void;
}

export default function ErrorState({
    title = 'Something went wrong',
    message = 'We encountered an unexpected error. Please try again.',
    onRetry,
}: ErrorStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center animate-fade-in">
            <div className="w-16 h-16 mb-6 rounded-full bg-destructive/10 flex items-center justify-center">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-destructive"
                >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
            </div>
            <h3 className="font-display font-bold text-xl mb-2">{title}</h3>
            <p className="text-muted-foreground text-sm max-w-md mb-6">{message}</p>
            {onRetry && (
                <Button onClick={onRetry} variant="outline" className="border-brass/30 text-brass hover:bg-brass/10">
                    Try Again
                </Button>
            )}
        </div>
    );
}
