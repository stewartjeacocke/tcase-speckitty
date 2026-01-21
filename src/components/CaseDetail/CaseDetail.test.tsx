/**
 * Component tests for CaseDetail
 * Tests release button visibility based on claim ownership
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CaseDetail } from './CaseDetail';
import { TargetingCase } from '../../types/case';
import { currentOfficer } from '../../services/mockData';

// Mock the currentOfficer module
jest.mock('../../services/mockData', () => ({
  currentOfficer: {
    id: 'officer-001',
    name: 'Officer Smith',
  },
}));

describe('CaseDetail', () => {
  const baseCase: TargetingCase = {
    id: 'case-001',
    status: 'active',
    individual: {
      name: 'John Doe',
      nationality: 'USA',
    },
    travel: {
      arrivalDateTime: '2026-01-22T10:00:00Z',
      departurePort: { code: 'LAX', name: 'Los Angeles International' },
      arrivalPort: { code: 'JFK', name: 'New York JFK' },
    },
    riskScore: 75,
    createdAt: '2026-01-20T08:00:00Z',
    updatedAt: '2026-01-21T09:00:00Z',
    claimStatus: 'unclaimed',
  };

  describe('release button visibility', () => {
    test('shows release button for case claimed by current user (FR-006)', () => {
      const ownCase: TargetingCase = {
        ...baseCase,
        claimStatus: 'claimed',
        claim: {
          officer: { id: 'officer-001', name: 'Officer Smith' },
          claimedAt: '2026-01-21T10:00:00Z',
        },
      };

      render(<CaseDetail targetingCase={ownCase} onRelease={jest.fn()} />);

      const releaseButton = screen.getByRole('button', { name: /release/i });
      expect(releaseButton).toBeInTheDocument();
      expect(releaseButton).toHaveTextContent('Release Case');
    });

    test('hides release button for case claimed by another officer (FR-007)', () => {
      const otherCase: TargetingCase = {
        ...baseCase,
        claimStatus: 'claimed',
        claim: {
          officer: { id: 'officer-002', name: 'Officer Jones' },
          claimedAt: '2026-01-21T10:00:00Z',
        },
      };

      render(<CaseDetail targetingCase={otherCase} onRelease={jest.fn()} />);

      const releaseButton = screen.queryByRole('button', { name: /release/i });
      expect(releaseButton).not.toBeInTheDocument();
    });

    test('hides release button for unclaimed case', () => {
      const unclaimedCase: TargetingCase = {
        ...baseCase,
        claimStatus: 'unclaimed',
      };

      render(<CaseDetail targetingCase={unclaimedCase} onRelease={jest.fn()} />);

      const releaseButton = screen.queryByRole('button', { name: /release/i });
      expect(releaseButton).not.toBeInTheDocument();
    });

    test('hides release button for resolved case', () => {
      const resolvedCase: TargetingCase = {
        ...baseCase,
        claimStatus: 'resolved',
        claim: {
          officer: { id: 'officer-001', name: 'Officer Smith' },
          claimedAt: '2026-01-21T10:00:00Z',
        },
      };

      render(<CaseDetail targetingCase={resolvedCase} onRelease={jest.fn()} />);

      const releaseButton = screen.queryByRole('button', { name: /release/i });
      expect(releaseButton).not.toBeInTheDocument();
    });

    test('hides release button when onRelease handler not provided', () => {
      const ownCase: TargetingCase = {
        ...baseCase,
        claimStatus: 'claimed',
        claim: {
          officer: { id: 'officer-001', name: 'Officer Smith' },
          claimedAt: '2026-01-21T10:00:00Z',
        },
      };

      render(<CaseDetail targetingCase={ownCase} />);

      const releaseButton = screen.queryByRole('button', { name: /release/i });
      expect(releaseButton).not.toBeInTheDocument();
    });
  });

  describe('release button interaction', () => {
    test('clicking release button calls onRelease handler with case ID', async () => {
      const user = userEvent.setup();
      const handleRelease = jest.fn();
      const ownCase: TargetingCase = {
        ...baseCase,
        id: 'case-123',
        claimStatus: 'claimed',
        claim: {
          officer: { id: 'officer-001', name: 'Officer Smith' },
          claimedAt: '2026-01-21T10:00:00Z',
        },
      };

      render(<CaseDetail targetingCase={ownCase} onRelease={handleRelease} />);

      const releaseButton = screen.getByRole('button', { name: /release/i });
      await user.click(releaseButton);

      expect(handleRelease).toHaveBeenCalledWith('case-123');
      expect(handleRelease).toHaveBeenCalledTimes(1);
    });
  });

  describe('data display', () => {
    test('displays case information', () => {
      render(<CaseDetail targetingCase={baseCase} />);

      expect(screen.getByRole('heading', { name: 'John Doe' })).toBeInTheDocument();
      expect(screen.getByText('USA')).toBeInTheDocument();
      expect(screen.getByText(/risk: 75/i)).toBeInTheDocument();
      expect(screen.getByText('case-001')).toBeInTheDocument();
    });

    test('shows claim status and officer name for claimed case', () => {
      const claimedCase: TargetingCase = {
        ...baseCase,
        individual: { name: 'Jane Smith', nationality: 'Canada' },
        claimStatus: 'claimed',
        claim: {
          officer: { id: 'officer-002', name: 'Officer Jones' },
          claimedAt: '2026-01-21T10:00:00Z',
        },
      };

      render(<CaseDetail targetingCase={claimedCase} />);

      expect(screen.getByText('claimed')).toBeInTheDocument();
      expect(screen.getByText(/by Officer Jones/i)).toBeInTheDocument();
    });

    test('displays unclaimed status without officer name', () => {
      render(<CaseDetail targetingCase={baseCase} />);

      expect(screen.getByText('unclaimed')).toBeInTheDocument();
      expect(screen.queryByText(/by/i)).not.toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    test('release button has accessible label', () => {
      const ownCase: TargetingCase = {
        ...baseCase,
        claimStatus: 'claimed',
        claim: {
          officer: { id: 'officer-001', name: 'Officer Smith' },
          claimedAt: '2026-01-21T10:00:00Z',
        },
      };

      render(<CaseDetail targetingCase={ownCase} onRelease={jest.fn()} />);

      const releaseButton = screen.getByRole('button', { name: /release/i });
      expect(releaseButton).toHaveAttribute('aria-label', 'Release this case');
    });

    test('has semantic article element with labeled heading', () => {
      render(<CaseDetail targetingCase={baseCase} />);

      const article = screen.getByRole('article');
      expect(article).toBeInTheDocument();
      expect(article).toHaveAttribute('aria-labelledby', 'case-title');

      const heading = screen.getByRole('heading', { name: 'John Doe' });
      expect(heading).toHaveAttribute('id', 'case-title');
    });
  });
});
