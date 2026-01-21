/**
 * Component tests for CaseListRow
 * Tests claim button visibility and click behavior
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CaseListRow } from './CaseListRow';
import { CaseListItem } from '../../types/caseDisplay';

describe('CaseListRow', () => {
  const baseCase: CaseListItem = {
    id: 'case-001',
    name: 'John Doe',
    nationality: 'USA',
    riskScore: 75,
    arrivalDateTime: '2026-01-22 10:00 AM',
    claimStatus: 'unclaimed',
    claimedByName: '',
    departurePort: 'LAX',
    arrivalPort: 'JFK',
    canClaim: true,
  };

  describe('claim button visibility', () => {
    test('shows claim button for unclaimed case (FR-008)', () => {
      const unclaimedCase: CaseListItem = {
        ...baseCase,
        canClaim: true,
        claimStatus: 'unclaimed',
      };

      render(<table><tbody><CaseListRow caseItem={unclaimedCase} onClaim={jest.fn()} /></tbody></table>);

      const claimButton = screen.getByRole('button', { name: /claim case for john doe/i });
      expect(claimButton).toBeInTheDocument();
      expect(claimButton).toHaveTextContent('Claim');
    });

    test('hides claim button when canClaim is false', () => {
      const claimedCase: CaseListItem = {
        ...baseCase,
        canClaim: false,
        claimStatus: 'claimed',
        claimedByName: 'Officer Smith',
      };

      render(<table><tbody><CaseListRow caseItem={claimedCase} /></tbody></table>);

      const claimButton = screen.queryByRole('button', { name: /claim/i });
      expect(claimButton).not.toBeInTheDocument();
    });

    test('hides claim button for resolved case', () => {
      const resolvedCase: CaseListItem = {
        ...baseCase,
        canClaim: false,
        claimStatus: 'resolved',
        claimedByName: 'Officer Jones',
      };

      render(<table><tbody><CaseListRow caseItem={resolvedCase} /></tbody></table>);

      const claimButton = screen.queryByRole('button', { name: /claim/i });
      expect(claimButton).not.toBeInTheDocument();
    });
  });

  describe('claim button interaction', () => {
    test('clicking claim button calls onClaim handler', async () => {
      const user = userEvent.setup();
      const handleClaim = jest.fn();
      const unclaimedCase: CaseListItem = {
        ...baseCase,
        id: 'case-123',
        canClaim: true,
      };

      render(<table><tbody><CaseListRow caseItem={unclaimedCase} onClaim={handleClaim} /></tbody></table>);

      const claimButton = screen.getByRole('button', { name: /claim/i });
      await user.click(claimButton);

      expect(handleClaim).toHaveBeenCalledWith('case-123');
      expect(handleClaim).toHaveBeenCalledTimes(1);
    });

    test('claim button click stops propagation to row click', async () => {
      const user = userEvent.setup();
      const handleClaim = jest.fn();
      const handleRowClick = jest.fn();

      render(<table><tbody><CaseListRow caseItem={baseCase} onClaim={handleClaim} onClick={handleRowClick} /></tbody></table>);

      const claimButton = screen.getByRole('button', { name: /claim/i });
      await user.click(claimButton);

      // Claim handler should be called, but row click should not
      expect(handleClaim).toHaveBeenCalledTimes(1);
      expect(handleRowClick).not.toHaveBeenCalled();
    });
  });

  describe('data display', () => {
    test('displays all case information', () => {
      render(<table><tbody><CaseListRow caseItem={baseCase} /></tbody></table>);

      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('USA')).toBeInTheDocument();
      expect(screen.getByLabelText('Risk score 75')).toBeInTheDocument();
      expect(screen.getByText('2026-01-22 10:00 AM')).toBeInTheDocument();
      expect(screen.getByText('unclaimed')).toBeInTheDocument();
      expect(screen.getByText('LAX')).toBeInTheDocument();
      expect(screen.getByText('JFK')).toBeInTheDocument();
    });

    test('displays claimed by name when present', () => {
      const claimedCase: CaseListItem = {
        ...baseCase,
        claimStatus: 'claimed',
        claimedByName: 'Officer Smith',
        canClaim: false,
      };

      render(<table><tbody><CaseListRow caseItem={claimedCase} /></tbody></table>);

      expect(screen.getByText('Officer Smith')).toBeInTheDocument();
      expect(screen.getByText('claimed')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    test('claim button has accessible label', () => {
      render(<table><tbody><CaseListRow caseItem={baseCase} onClaim={jest.fn()} /></tbody></table>);

      const claimButton = screen.getByRole('button', { name: /claim case for john doe/i });
      expect(claimButton).toHaveAttribute('aria-label', 'Claim case for John Doe');
    });

    test('row has accessible label with case name', () => {
      render(<table><tbody><CaseListRow caseItem={baseCase} onClick={jest.fn()} /></tbody></table>);

      // Find the row (tr element with button role)
      const rows = screen.getAllByRole('button');
      const row = rows.find(r => r.getAttribute('aria-label') === 'Case for John Doe');
      expect(row).toBeDefined();
      expect(row).toHaveAttribute('aria-label', 'Case for John Doe');
    });
  });
});
