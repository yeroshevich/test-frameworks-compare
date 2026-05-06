import { E2E_DATA_TEST_IDS } from '../../shared/e2e/dataTestIds';
import { REPORT_PAGE_LEAD, REPORT_PAGE_TITLE } from './constants';
import styles from './ReportPage.module.scss';

export function ReportPage() {
  return (
    <main className={styles.page} data-testid={E2E_DATA_TEST_IDS.reportMarker}>
      <h1 className={styles.title}>{REPORT_PAGE_TITLE}</h1>
      <p className={styles.lead}>{REPORT_PAGE_LEAD}</p>
    </main>
  );
}
