import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GlobalError from '@/app/global-error';
import { reportError } from '@/lib/errorReporter';

vi.mock('@/lib/errorReporter', () => ({
  reportError: vi.fn(),
}));

const reportErrorMock = vi.mocked(reportError);

afterEach(() => {
  vi.unstubAllEnvs();
  reportErrorMock.mockClear();
});

const makeError = (message = 'fatal internal failure', digest?: string) =>
  Object.assign(new Error(message), digest !== undefined ? { digest } : {});

describe('GlobalError', () => {
  it('focuses its heading and reports the error once across re-renders', () => {
    const error = makeError('fatal internal failure', 'dig-42');
    const { rerender } = render(<GlobalError error={error} reset={vi.fn()} />);

    expect(screen.getByRole('heading', { name: /something went wrong/i })).toHaveFocus();
    expect(reportErrorMock).toHaveBeenCalledTimes(1);
    expect(reportErrorMock).toHaveBeenCalledWith(error, {
      boundary: 'global-error',
      digest: 'dig-42',
    });

    rerender(<GlobalError error={makeError('second error', 'dig-99')} reset={vi.fn()} />);
    expect(reportErrorMock).toHaveBeenCalledTimes(1);
  });

  it('calls reset when Try again is clicked', async () => {
    const reset = vi.fn();
    render(<GlobalError error={makeError()} reset={reset} />);

    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('hides the error message and digest outside development', () => {
    vi.stubEnv('NODE_ENV', 'production');
    render(<GlobalError error={makeError('secret stack detail', 'dig-prod')} reset={vi.fn()} />);

    expect(screen.queryByText(/secret stack detail/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/dig-prod/i)).not.toBeInTheDocument();
  });

  it('shows the error message and digest in development', () => {
    vi.stubEnv('NODE_ENV', 'development');
    render(<GlobalError error={makeError('dev detail', 'dig-dev')} reset={vi.fn()} />);

    expect(screen.getByText(/dev detail/i)).toBeInTheDocument();
    expect(screen.getByText(/Digest: dig-dev/)).toBeInTheDocument();
  });

  it('exposes a Go home link', () => {
    render(<GlobalError error={makeError()} reset={vi.fn()} />);
    expect(screen.getByRole('link', { name: /go home/i })).toHaveAttribute('href', '/');
  });
});
