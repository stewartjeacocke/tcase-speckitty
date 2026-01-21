/**
 * Component tests for StatusFilter
 * Tests rendering, options, onChange behavior, and accessibility
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatusFilter } from './StatusFilter';

describe('StatusFilter', () => {
  describe('rendering', () => {
    test('renders with selected value', () => {
      render(<StatusFilter value="unclaimed" onChange={jest.fn()} />);

      const select = screen.getByLabelText(/filter cases by claim status/i);
      expect(select).toBeInTheDocument();
      expect(select).toHaveValue('unclaimed');
    });

    test('renders with different selected value', () => {
      render(<StatusFilter value="claimed" onChange={jest.fn()} />);

      const select = screen.getByLabelText(/filter cases by claim status/i);
      expect(select).toHaveValue('claimed');
    });
  });

  describe('filter options (FR-004)', () => {
    test('displays all four filter options', () => {
      render(<StatusFilter value="all" onChange={jest.fn()} />);

      expect(screen.getByRole('option', { name: 'Unclaimed' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Claimed' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Resolved' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'All' })).toBeInTheDocument();
    });

    test('has exactly four options', () => {
      render(<StatusFilter value="all" onChange={jest.fn()} />);

      const options = screen.getAllByRole('option');
      expect(options).toHaveLength(4);
    });

    test('options have correct values', () => {
      render(<StatusFilter value="all" onChange={jest.fn()} />);

      expect(screen.getByRole('option', { name: 'Unclaimed' })).toHaveValue('unclaimed');
      expect(screen.getByRole('option', { name: 'Claimed' })).toHaveValue('claimed');
      expect(screen.getByRole('option', { name: 'Resolved' })).toHaveValue('resolved');
      expect(screen.getByRole('option', { name: 'All' })).toHaveValue('all');
    });
  });

  describe('onChange handler', () => {
    test('calls onChange when selection changes from unclaimed to claimed', async () => {
      const user = userEvent.setup();
      const handleChange = jest.fn();
      render(<StatusFilter value="unclaimed" onChange={handleChange} />);

      const select = screen.getByLabelText(/filter cases by claim status/i);
      await user.selectOptions(select, 'claimed');

      expect(handleChange).toHaveBeenCalledWith('claimed');
      expect(handleChange).toHaveBeenCalledTimes(1);
    });

    test('calls onChange when selection changes to all', async () => {
      const user = userEvent.setup();
      const handleChange = jest.fn();
      render(<StatusFilter value="unclaimed" onChange={handleChange} />);

      const select = screen.getByLabelText(/filter cases by claim status/i);
      await user.selectOptions(select, 'all');

      expect(handleChange).toHaveBeenCalledWith('all');
    });

    test('calls onChange when selection changes to resolved', async () => {
      const user = userEvent.setup();
      const handleChange = jest.fn();
      render(<StatusFilter value="claimed" onChange={handleChange} />);

      const select = screen.getByLabelText(/filter cases by claim status/i);
      await user.selectOptions(select, 'resolved');

      expect(handleChange).toHaveBeenCalledWith('resolved');
    });
  });

  describe('accessibility', () => {
    test('has accessible label via aria-label', () => {
      render(<StatusFilter value="all" onChange={jest.fn()} />);

      const select = screen.getByLabelText(/filter cases by claim status/i);
      expect(select).toHaveAttribute('aria-label', 'Filter cases by claim status');
    });

    test('select is keyboard accessible', () => {
      render(<StatusFilter value="unclaimed" onChange={jest.fn()} />);

      const select = screen.getByLabelText(/filter cases by claim status/i);
      expect(select).toBeInTheDocument();

      // Verify it's a select element (keyboard navigable by default)
      expect(select.tagName).toBe('SELECT');
    });

    test('has visible label text', () => {
      render(<StatusFilter value="unclaimed" onChange={jest.fn()} />);

      const label = screen.getByText('Status:');
      expect(label).toBeInTheDocument();
    });
  });
});
