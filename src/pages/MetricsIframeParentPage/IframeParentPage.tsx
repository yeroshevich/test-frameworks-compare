import { useMemo } from 'react';
import { E2E_DATA_TEST_IDS } from '../../shared/e2e/dataTestIds';
import { PARENT_DESCRIPTION, PARENT_TITLE } from './constants';
import styles from './IframeParentPage.module.scss';

export function IframeParentPage() {
  const innerSrc = useMemo(() => {
    return new URL('/metrics/iframe-inner', window.location.origin).toString();
  }, []);

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{PARENT_TITLE}</h1>
      <p className={styles.lead}>{PARENT_DESCRIPTION}</p>
      <iframe
        title="metrics-inner-frame"
        className={styles.iframe}
        data-testid={E2E_DATA_TEST_IDS.metricsIframe}
        src={innerSrc}
      />
    </main>
  );
}
