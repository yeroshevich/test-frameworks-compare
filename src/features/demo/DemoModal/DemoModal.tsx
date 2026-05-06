import { useRef } from 'react';
import {
  CLOSE_MODAL_BUTTON_LABEL,
  MODAL_DESCRIPTION,
  MODAL_TITLE,
  OPEN_MODAL_BUTTON_LABEL,
} from './constants';
import { E2E_DATA_TEST_IDS } from '../../../shared/e2e/dataTestIds';
import styles from './DemoModal.module.scss';
import type { DemoModalProps } from './types';

export function DemoModal({ onModalFlowCompleted }: DemoModalProps) {
  const dialogReference = useRef<HTMLDialogElement>(null);
  const hasOpenedReference = useRef(false);

  function handleOpenClick() {
    hasOpenedReference.current = true;
    dialogReference.current?.showModal();
  }

  function handleDialogClose() {
    if (!hasOpenedReference.current) {
      return;
    }
    onModalFlowCompleted();
  }

  return (
    <div className={styles.actions}>
      <button
        className={styles.openButton}
        type="button"
        data-testid={E2E_DATA_TEST_IDS.demoModalOpen}
        onClick={handleOpenClick}
      >
        {OPEN_MODAL_BUTTON_LABEL}
      </button>
      <dialog
        ref={dialogReference}
        className={styles.dialog}
        data-testid={E2E_DATA_TEST_IDS.demoModalDialog}
        onClose={handleDialogClose}
        onCancel={handleDialogClose}
      >
        <div className={styles.dialogInner}>
          <h2 className={styles.dialogTitle}>{MODAL_TITLE}</h2>
          <p className={styles.dialogText}>{MODAL_DESCRIPTION}</p>
          <button
            className={styles.closeButton}
            type="button"
            data-testid={E2E_DATA_TEST_IDS.demoModalClose}
            onClick={() => dialogReference.current?.close()}
          >
            {CLOSE_MODAL_BUTTON_LABEL}
          </button>
        </div>
      </dialog>
    </div>
  );
}
