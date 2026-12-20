import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Application,
  ApplicationStatus,
  PersistedState,
  Task,
  TaskType,
  TimelineEvent,
} from '../domain/models';
import { loadTrackerState, resetTrackerState, saveTrackerState } from '../data/storage';
import {
  computePrioritizedTasks,
  getTopTaskPerApplication,
  PrioritizedTask,
} from '../domain/prioritization';
import { toISODate } from '../domain/dateUtils';

export interface UndoEntry {
  taskId: string;
  applicationId: string;
  taskTitle: string;
  isSuggested: boolean;
  timelineEventId: string;
  previousUpdatedAt: string;
  completedAt: string;
}

export function useTrackerState() {
  const initialLoadRef = useRef<ReturnType<typeof loadTrackerState> | null>(null);
  if (!initialLoadRef.current) {
    initialLoadRef.current = loadTrackerState();
  }

  const [persistedState, setPersistedState] = useState<PersistedState>(
    () => initialLoadRef.current!.state
  );
  const [storageWarning, setStorageWarning] = useState<string | null>(
    () => initialLoadRef.current!.warning
  );
  const [isUnsupportedVersion, setIsUnsupportedVersion] = useState<boolean>(
    () => initialLoadRef.current!.status === 'unsupported_version'
  );
  const [undoEntry, setUndoEntry] = useState<UndoEntry | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (isUnsupportedVersion) {
      return;
    }
    const result = saveTrackerState(persistedState);
    if (!result.ok) {
      setStorageWarning(result.error);
    } else if (storageWarning) {
      setStorageWarning(null);
    }
  }, [persistedState, isUnsupportedVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  const dismissedSuggestionIds = useMemo(
    () => new Set(persistedState.dismissedSuggestionIds),
    [persistedState.dismissedSuggestionIds]
  );

  const prioritizedTasks = useMemo(
    () =>
      computePrioritizedTasks(persistedState.applications, {
        dismissedSuggestionIds,
      }),
    [persistedState.applications, dismissedSuggestionIds]
  );

  const topTaskByAppId = useMemo(
    () => getTopTaskPerApplication(prioritizedTasks),
    [prioritizedTasks]
  );

  const completeTask = useCallback(
    (task: PrioritizedTask) => {
      const nowIso = toISODate(new Date());
      const eventId = `evt-complete-${task.id}-${Date.now()}`;
      const isFollowUp = task.isSuggested || task.type === 'student_follow_up';
      const newEvent: TimelineEvent = {
        id: eventId,
        applicationId: task.applicationId,
        timestamp: nowIso,
        source: 'student',
        kind: isFollowUp ? 'follow_up_recorded' : 'task_completed',
        summary: task.isSuggested
          ? 'You recorded a follow-up from Next Steps'
          : `You marked completed: ${task.title}`,
      };

      const targetApp = persistedState.applications.find((a) => a.id === task.applicationId);
      const previousUpdatedAt = targetApp?.updatedAt ?? nowIso;

      setPersistedState((prev) => ({
        ...prev,
        dismissedSuggestionIds: task.isSuggested
          ? Array.from(new Set([...prev.dismissedSuggestionIds, task.id]))
          : prev.dismissedSuggestionIds,
        applications: prev.applications.map((app) => {
          if (app.id !== task.applicationId) return app;
          return {
            ...app,
            updatedAt: nowIso,
            tasks: task.isSuggested
              ? app.tasks
              : app.tasks.map((t) => (t.id === task.id ? { ...t, completedAt: nowIso } : t)),
            timeline: [newEvent, ...app.timeline],
          };
        }),
      }));

      setUndoEntry({
        taskId: task.id,
        applicationId: task.applicationId,
        taskTitle: task.title,
        isSuggested: task.isSuggested,
        timelineEventId: eventId,
        previousUpdatedAt,
        completedAt: nowIso,
      });
    },
    [persistedState.applications]
  );

  const undoLastCompletion = useCallback(() => {
    if (!undoEntry) return;
    const entry = undoEntry;

    setPersistedState((prev) => ({
      ...prev,
      dismissedSuggestionIds: entry.isSuggested
        ? prev.dismissedSuggestionIds.filter((id) => id !== entry.taskId)
        : prev.dismissedSuggestionIds,
      applications: prev.applications.map((app) => {
        if (app.id !== entry.applicationId) return app;
        return {
          ...app,
          updatedAt: app.updatedAt === entry.completedAt ? entry.previousUpdatedAt : app.updatedAt,
          tasks: entry.isSuggested
            ? app.tasks
            : app.tasks.map((t) => (t.id === entry.taskId ? { ...t, completedAt: null } : t)),
          timeline: app.timeline.filter((evt) => evt.id !== entry.timelineEventId),
        };
      }),
    }));

    setUndoEntry(null);
  }, [undoEntry]);

  const dismissUndo = useCallback(() => {
    setUndoEntry(null);
  }, []);

  const addReminder = useCallback(
    (appId: string, input: { title: string; type: TaskType; dueDate: string }) => {
      const nowIso = toISODate(new Date());
      const newTask: Task = {
        id: `task-student-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        applicationId: appId,
        type: input.type,
        title: input.title.trim(),
        dueDate: input.dueDate,
        isDateOnly: true,
        source: 'student',
        createdAt: nowIso,
        completedAt: null,
        dismissedAt: null,
      };
      setPersistedState((prev) => ({
        ...prev,
        applications: prev.applications.map((app) =>
          app.id === appId ? { ...app, tasks: [newTask, ...app.tasks] } : app
        ),
      }));
    },
    []
  );

  const updateReminder = useCallback(
    (appId: string, taskId: string, input: { title: string; type: TaskType; dueDate: string }) => {
      setPersistedState((prev) => ({
        ...prev,
        applications: prev.applications.map((app) =>
          app.id === appId
            ? {
                ...app,
                tasks: app.tasks.map((t) =>
                  t.id === taskId
                    ? { ...t, title: input.title.trim(), type: input.type, dueDate: input.dueDate }
                    : t
                ),
              }
            : app
        ),
      }));
    },
    []
  );

  const deleteReminder = useCallback((appId: string, taskId: string) => {
    setPersistedState((prev) => ({
      ...prev,
      applications: prev.applications.map((app) =>
        app.id === appId ? { ...app, tasks: app.tasks.filter((t) => t.id !== taskId) } : app
      ),
    }));
  }, []);

  const updateStudentStatus = useCallback((appId: string, status: ApplicationStatus | null) => {
    const nowIso = toISODate(new Date());
    setPersistedState((prev) => ({
      ...prev,
      applications: prev.applications.map((app) => {
        if (app.id !== appId) return app;
        const evt: TimelineEvent = {
          id: `evt-status-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          applicationId: appId,
          timestamp: nowIso,
          source: 'student',
          kind: 'status_change',
          summary: status
            ? `You recorded personal status: ${status}`
            : 'Cleared personal status override',
        };
        return {
          ...app,
          studentStatus: status,
          updatedAt: nowIso,
          timeline: [evt, ...app.timeline],
        };
      }),
    }));
  }, []);

  const updateNotes = useCallback(
    (appId: string, notes: string): { persisted: boolean; message: string } => {
      setPersistedState((prev) => ({
        ...prev,
        applications: prev.applications.map((app) => (app.id === appId ? { ...app, notes } : app)),
      }));
      if (isUnsupportedVersion || storageWarning) {
        return {
          persisted: false,
          message: 'Updated in memory only (browser storage unavailable)',
        };
      }
      return { persisted: true, message: 'Notes saved' };
    },
    [isUnsupportedVersion, storageWarning]
  );

  const resetDemoData = useCallback(() => {
    const { state, saveResult } = resetTrackerState();
    setIsUnsupportedVersion(false);
    setPersistedState(state);
    setUndoEntry(null);
    if (!saveResult.ok) {
      setStorageWarning(saveResult.error);
      setResetNotice('Demo data reset in memory, but browser storage could not be updated.');
    } else {
      setStorageWarning(null);
      setResetNotice('Demo data has been reset with fresh fictional dates.');
    }
  }, []);

  const dismissResetNotice = useCallback(() => {
    setResetNotice(null);
  }, []);

  return {
    applications: persistedState.applications as Application[],
    prioritizedTasks,
    topTaskByAppId,
    undoEntry,
    storageWarning,
    resetNotice,
    completeTask,
    undoLastCompletion,
    dismissUndo,
    addReminder,
    updateReminder,
    deleteReminder,
    updateStudentStatus,
    updateNotes,
    resetDemoData,
    dismissResetNotice,
  };
}
