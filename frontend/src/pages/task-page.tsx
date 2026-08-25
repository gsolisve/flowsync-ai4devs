import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { AlertCircleIcon } from 'lucide-react'
import { useAuth } from '@/auth/use-auth'
import { FieldError } from '@/components/field-error'
import { FullScreenLoader } from '@/components/full-screen-loader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import * as api from '@/lib/api'
import { ApiError } from '@/lib/api'
import type { TaskDetail, TaskStatus } from '@/lib/types'

const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pendiente',
  in_progress: 'En curso',
  done: 'Hecho',
}

export function TaskPage() {
  const { id } = useParams<{ id: string }>()
  const { token } = useAuth()
  const [task, setTask] = useState<TaskDetail | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [dueDate, setDueDate] = useState('')
  const [dueDateError, setDueDateError] = useState<string | undefined>()

  // `ProtectedRoute` garantiza que aquí ya hay sesión resuelta.
  useEffect(() => {
    if (!token || !id) return

    let cancelled = false

    api
      .getTask(Number(id), token)
      .then((data) => {
        if (cancelled) return
        setTask(data)
        setDueDate(data.dueDate ?? '')
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(
          error instanceof ApiError ? error.message : 'No se pudo cargar la tarea.',
        )
      })

    return () => {
      cancelled = true
    }
  }, [token, id])

  if (!token) return null

  const commitDueDate = (value: string) => {
    if (!task) return
    const committed = task.dueDate ?? ''
    if (value === committed) return

    setDueDateError(undefined)

    api
      .updateTask(task.id, { dueDate: value === '' ? null : value }, token)
      .then((updated) => {
        setTask(updated)
        setDueDate(updated.dueDate ?? '')
      })
      .catch((error: unknown) => {
        setDueDate(committed)
        setDueDateError(
          error instanceof ApiError
            ? (error.fieldErrors.dueDate ?? error.message)
            : 'No se pudo actualizar la fecha de vencimiento.',
        )
      })
  }

  return (
    <div className="bg-muted/40 min-h-svh p-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        {loadError && (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
        )}

        {!task && !loadError ? (
          <FullScreenLoader />
        ) : task ? (
          <Card>
            <CardHeader>
              <CardTitle>{task.title}</CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              <div>
                <p className="text-muted-foreground text-xs font-medium">
                  Responsable
                </p>
                <p>{task.assignee.fullName ?? 'Sin nombre'}</p>
              </div>

              <div>
                <p className="text-muted-foreground text-xs font-medium">
                  Estado
                </p>
                <p>{STATUS_LABELS[task.status]}</p>
              </div>

              {task.isOverdue && (
                <div className="bg-destructive/10 text-destructive w-fit rounded-md px-3 py-1 text-sm font-medium">
                  Vencida
                </div>
              )}

              <div>
                <Label htmlFor="dueDate">Fecha de vencimiento</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={dueDate}
                  onChange={(event) => {
                    setDueDate(event.target.value)
                    commitDueDate(event.target.value)
                  }}
                  onBlur={(event) => commitDueDate(event.target.value)}
                  aria-invalid={Boolean(dueDateError)}
                  aria-describedby={dueDateError ? 'dueDate-error' : undefined}
                />
                <FieldError id="dueDate-error" message={dueDateError} />
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  )
}
