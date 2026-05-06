import { useState } from 'react';
import { E2E_DATA_TEST_IDS } from '../../shared/e2e/dataTestIds';
import { INNER_BUTTON_LABEL, INNER_OK_TEXT, INNER_TITLE } from './constants';
import styles from './IframeInnerPage.module.scss';

export function IframeInnerPage() {
  const [isDone, setDone] = useState(false);

  return (
    <div className={styles.wrap}>
      <h1 className={styles.title}>{INNER_TITLE}</h1>
      <button
        type="button"
        className={styles.button}
        data-testid={E2E_DATA_TEST_IDS.iframeInnerButton}
        onClick={() => setDone(true)}
      >
        {INNER_BUTTON_LABEL}
      </button>
      {isDone ? (
        <p className={styles.result} data-testid={E2E_DATA_TEST_IDS.iframeInnerResult}>
          {INNER_OK_TEXT}
        </p>
      ) : null}
    </div>
  );
}
