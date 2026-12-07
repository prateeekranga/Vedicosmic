import { Suspense, lazy, useEffect } from 'react';
import { PRINT_DIALOG_EVENT } from '@/lib/print/printSettings';
import type { PrintReportData } from '@/lib/print/types';

/**
 * The printed report is large, and only needed once a result is on screen, so it loads as its own
 * chunk. The chunk starts loading as soon as a result appears. If the Print button is pressed in
 * the moment before it arrives, the request is held and sent again when the report is ready,
 * instead of printing the bare page.
 */
const loadPrintReport = () => import('@/components/numerology/PrintReport');
const PrintReport = lazy(() => loadPrintReport().then((m) => ({ default: m.PrintReport })));

let ready = false;
const whenReady = () => loadPrintReport().then(() => { ready = true; });

export function LazyPrintReport({ report }: { report: PrintReportData }) {
  useEffect(() => {
    void whenReady();
    const onRequest = (e: Event) => {
      if (ready) return; // the report is mounted and handles it
      e.preventDefault();
      void whenReady().then(() => {
        // Let React mount the report, then ask again.
        window.setTimeout(() => window.dispatchEvent(new CustomEvent(PRINT_DIALOG_EVENT, { cancelable: true })), 60);
      });
    };
    window.addEventListener(PRINT_DIALOG_EVENT, onRequest);
    return () => window.removeEventListener(PRINT_DIALOG_EVENT, onRequest);
  }, []);
  return (
    <Suspense fallback={null}>
      <PrintReport report={report} />
    </Suspense>
  );
}
