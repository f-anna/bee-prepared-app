import { useMemo } from 'react'
import type { HiveGroup } from '../components/hive/Honeycomb'
import { useStore } from '../store/useStore'
import { currentSemester, progress } from './model'

export function useCurrentSemester() {
  const semesters = useStore((s) => s.semesters)
  return useMemo(() => currentSemester(semesters), [semesters])
}

/** Hive groups and progress for one semester. */
export function useHive(semesterId: string | undefined) {
  const subjects = useStore((s) => s.subjects)
  const tasks = useStore((s) => s.tasks)
  return useMemo(() => {
    const subs = subjects.filter((s) => s.semesterId === semesterId)
    const groups: HiveGroup[] = subs.map((sub) => ({
      id: sub.id,
      name: sub.name,
      color: sub.color,
      cells: tasks
        .filter((t) => t.subjectId === sub.id)
        .sort((a, b) => a.due.localeCompare(b.due))
        .map((t) => ({ id: t.id, filled: t.done, label: t.title })),
    }))
    const semTasks = tasks.filter((t) => subs.some((s) => s.id === t.subjectId))
    return { subjects: subs, groups, progress: progress(semTasks) }
  }, [subjects, tasks, semesterId])
}
