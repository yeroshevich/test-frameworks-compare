import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DemoModal } from '../../features/demo/DemoModal/DemoModal';
import { ScenarioCompletionPanel } from '../../features/flow/ScenarioCompletionPanel/ScenarioCompletionPanel';
import { OrderForm } from '../../features/orders/OrderForm/OrderForm';
import { CsvFilePicker } from '../../features/uploads/CsvFilePicker/CsvFilePicker';
import {
  CSV_SECTION_DESCRIPTION,
  CSV_SECTION_TITLE,
  METRICS_IFRAME_LINK_LABEL,
  METRICS_REPORT_LINK_LABEL,
  METRICS_SECTION_DESCRIPTION,
  METRICS_SECTION_TITLE,
  MODAL_SECTION_DESCRIPTION,
  MODAL_SECTION_TITLE,
  ORDER_COMPLETED_NOTE,
  ORDER_SECTION_DESCRIPTION,
  ORDER_SECTION_TITLE,
  PAGE_LEAD,
  PAGE_TITLE,
} from './constants';
import { E2E_DATA_TEST_IDS } from '../../shared/e2e/dataTestIds';
import styles from './AppPage.module.scss';

export function AppPage() {
  const [isOrderComplete, setOrderComplete] = useState(false);
  const [isModalComplete, setModalComplete] = useState(false);
  const [isCsvComplete, setCsvComplete] = useState(false);

  return (
    <main className={styles.page} data-testid={E2E_DATA_TEST_IDS.appMainMarker}>
      <div className={styles.inner}>
        <h1 className={styles.title}>{PAGE_TITLE}</h1>
        <p className={styles.lead}>{PAGE_LEAD}</p>

        <section className={styles.section} aria-labelledby="order-section-title">
          <h2 id="order-section-title" className={styles.sectionTitle}>
            {ORDER_SECTION_TITLE}
          </h2>
          <p className={styles.sectionDescription}>{ORDER_SECTION_DESCRIPTION}</p>
          {isOrderComplete ? (
            <p className={styles.badge} role="status">
              {ORDER_COMPLETED_NOTE}
            </p>
          ) : null}
          <OrderForm onSubmitSuccess={() => setOrderComplete(true)} />
        </section>

        <section className={styles.section} aria-labelledby="modal-section-title">
          <h2 id="modal-section-title" className={styles.sectionTitle}>
            {MODAL_SECTION_TITLE}
          </h2>
          <p className={styles.sectionDescription}>{MODAL_SECTION_DESCRIPTION}</p>
          <DemoModal onModalFlowCompleted={() => setModalComplete(true)} />
        </section>

        <section className={styles.section} aria-labelledby="csv-section-title">
          <h2 id="csv-section-title" className={styles.sectionTitle}>
            {CSV_SECTION_TITLE}
          </h2>
          <p className={styles.sectionDescription}>{CSV_SECTION_DESCRIPTION}</p>
          <CsvFilePicker onValidCsvSelected={() => setCsvComplete(true)} />
        </section>

        <section className={styles.section} aria-labelledby="metrics-section-title">
          <h2 id="metrics-section-title" className={styles.sectionTitle}>
            {METRICS_SECTION_TITLE}
          </h2>
          <p className={styles.sectionDescription}>{METRICS_SECTION_DESCRIPTION}</p>
          <nav className={styles.metricsLinks} aria-label="Метрики">
            <a
              className={styles.metricsLink}
              href="/metrics/report"
              target="_blank"
              rel="noopener noreferrer"
              data-testid={E2E_DATA_TEST_IDS.openReportNewTab}
            >
              {METRICS_REPORT_LINK_LABEL}
            </a>
            <Link className={styles.metricsLink} to="/metrics/iframe-parent">
              {METRICS_IFRAME_LINK_LABEL}
            </Link>
          </nav>
        </section>

        <ScenarioCompletionPanel
          isOrderComplete={isOrderComplete}
          isModalComplete={isModalComplete}
          isCsvComplete={isCsvComplete}
        />
      </div>
    </main>
  );
}
