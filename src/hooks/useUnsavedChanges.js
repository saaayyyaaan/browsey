import { useEffect, useState, useCallback } from 'react';

export function useUnsavedChanges(isDirty) {
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  // 1. Intercept browser window / tab closing or refreshing (beforeunload)
  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (e) => {
      console.warn('[Browsey Alert] Form has unsaved changes. Intercepting browser reload/close.');
      e.preventDefault();
      e.returnValue = 'You have unsaved changes that will be lost if you leave this page.';
      return e.returnValue;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  // 2. Intercept browser back / forward button clicks (popstate)
  useEffect(() => {
    if (!isDirty) return;

    const handlePopState = (e) => {
      console.warn('[Browsey Alert] Browser back button pressed with unsaved changes.');
      const confirmLeave = window.confirm(
        'You have unsaved changes on this form! If you go back or leave now, your changes won\'t be saved. Are you sure you want to leave?'
      );
      if (!confirmLeave) {
        window.history.pushState(null, '', window.location.href);
      }
    };

    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isDirty]);

  // Helper for custom UI back button or route navigation clicks
  const confirmNavigation = useCallback((onConfirmCallback) => {
    if (!isDirty) {
      if (onConfirmCallback) onConfirmCallback();
      return true;
    }
    console.warn('[Browsey Alert] Navigation attempted with unsaved changes. Opening prompt modal.');
    setPendingNavigation(() => onConfirmCallback);
    setShowPromptModal(true);
    return false;
  }, [isDirty]);

  const handleConfirmLeave = useCallback(() => {
    setShowPromptModal(false);
    if (pendingNavigation) {
      pendingNavigation();
      setPendingNavigation(null);
    }
  }, [pendingNavigation]);

  const handleCancelStay = useCallback(() => {
    setShowPromptModal(false);
    setPendingNavigation(null);
  }, []);

  return {
    showPromptModal,
    confirmNavigation,
    handleConfirmLeave,
    handleCancelStay,
  };
}
