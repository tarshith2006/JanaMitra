import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import '../i18n/index.ts';
import { GlobalSearchBar } from '../components/GlobalSearchBar.tsx';
import { OfflineStatusManager } from '../components/OfflineStatusManager.tsx';
import { SchemeFinderPage } from '../pages/SchemeFinderPage.tsx';
import { ServicesPage } from '../pages/ServicesPage.tsx';
import { StaySafePage } from '../pages/StaySafePage.tsx';

describe('Core Page Component Tests', () => {
  it('filters e-Governance services by search query', () => {
    render(
      <MemoryRouter>
        <ServicesPage />
      </MemoryRouter>
    );
    const search = screen.getByLabelText(/search e-governance services/i);
    fireEvent.change(search, { target: { value: 'DigiLocker' } });
    expect(screen.getByText(/DigiLocker Digital Document Wallet/i)).toBeInTheDocument();
  });

  it('displays informational disclaimer and matched schemes on Scheme Finder', () => {
    render(
      <MemoryRouter>
        <SchemeFinderPage />
      </MemoryRouter>
    );
    expect(screen.getAllByText(/Informational\. Verify on official portal\./i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /Find Matching Schemes/i }));
    expect(screen.getByText(/PM-KISAN Samman Nidhi/i)).toBeInTheDocument();
  });

  it('evaluates scam simulator choice and reveals red flags on Stay Safe Online', () => {
    render(
      <MemoryRouter>
        <StaySafePage />
      </MemoryRouter>
    );
    const safeButton = screen.getByRole('button', {
      name: /Hang up immediately and check your bank branch if unsure/i,
    });
    fireEvent.click(safeButton);
    expect(screen.getByText(/Safe Choice/i)).toBeInTheDocument();
    expect(screen.getByText(/Red Flags to Notice/i)).toBeInTheDocument();
  });

  it('searches across services, schemes, and literacy topics from the global header search bar', () => {
    render(
      <MemoryRouter>
        <GlobalSearchBar />
      </MemoryRouter>
    );
    const input = screen.getByRole('searchbox', {
      name: /search services, schemes, or literacy lessons/i,
    });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'PM-KISAN' } });
    expect(screen.getByText(/e-Governance Services/i)).toBeInTheDocument();
    expect(screen.getByText(/Welfare Schemes/i)).toBeInTheDocument();
    expect(screen.getAllByText(/PM-KISAN Samman Nidhi/i).length).toBeGreaterThanOrEqual(2);
  });

  it('alerts users with offline status bar, toast, and cached content indicator on connectivity change', () => {
    render(
      <MemoryRouter initialEntries={['/services']}>
        <OfflineStatusManager queuedSurveysCount={1} syncNotice={null} />
      </MemoryRouter>
    );

    // Online cached content indicator on offline-ready route
    expect(screen.getByText(/Cached & accessible offline/i)).toBeInTheDocument();

    // Simulate going offline
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });

    expect(screen.getByText(/Offline Mode/i)).toBeInTheDocument();
    expect(screen.getByText(/You are now offline/i)).toBeInTheDocument();
    expect(screen.getByText(/1 survey queued for sync/i)).toBeInTheDocument();

    // Expand cached content accessibility overview
    fireEvent.click(screen.getAllByRole('button', { name: /View cached pages/i })[0]);
    expect(screen.getByText(/Offline & Cached Content Accessibility/i)).toBeInTheDocument();
    expect(screen.getByText(/Cached & Ready Offline/i)).toBeInTheDocument();

    // Simulate returning online
    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.getByText(/Back online/i)).toBeInTheDocument();
  });
});
