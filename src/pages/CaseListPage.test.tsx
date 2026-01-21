/**
 * Integration tests for CaseListPage
 * Tests the integration of claim functionality through the page
 */

import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { CaseListPage } from './CaseListPage';
import { caseService } from '../services/caseService';

// Mock the caseService
jest.mock('../services/caseService');
const mockCaseService = caseService as jest.Mocked<typeof caseService>;

describe('CaseListPage', () => {
  const mockCases = [
    {
      id: 'case-001',
      status: 'active' as const,
      individual: { name: 'John Doe' },
      travel: { arrivalDateTime: '2026-01-22T10:00:00Z' },
      riskScore: 75,
      createdAt: '2026-01-20T08:00:00Z',
      updatedAt: '2026-01-20T08:00:00Z',
      claimStatus: 'unclaimed' as const,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockCaseService.getActiveCases.mockResolvedValue(mockCases);
  });

  test('renders page and displays cases', async () => {
    render(
      <BrowserRouter>
        <CaseListPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/active targeting cases/i)).toBeInTheDocument();
    });

    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  test('shows loading state initially', () => {
    render(
      <BrowserRouter>
        <CaseListPage />
      </BrowserRouter>
    );

    expect(screen.getByText(/loading cases/i)).toBeInTheDocument();
  });

  test('displays filter dropdown', async () => {
    render(
      <BrowserRouter>
        <CaseListPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/filter cases by claim status/i)).toBeInTheDocument();
    });
  });
});
