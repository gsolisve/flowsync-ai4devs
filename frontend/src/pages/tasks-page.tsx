import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AlertCircleIcon } from 'lucide-react'
import { useAuth } from '@/auth/use-auth'
import { useAuthForm } from '@/auth/use-auth-form'
import { FieldError } from '@/components/field-error'
import { FullScreenLoader } from '@/components/full-screen-loader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import * as api from '@/lib/api'
import { ApiError } from '@/lib/api'
import type { Task, TaskStatus } from '@/lib/types'

const FIELDS = ['title'] as const

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'in_progress', label: 'En curso' },
  { value: 'done', label: 'Hecho' },
]

export function TasksPage() {
  const { token } = useAuth()
  const { isSubmitting, formError, fieldErrors, submit } = useAuthForm(FIELDS)
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [title, setTitle] = useState('')

  // `ProtectedRoute` garantiza que aquí ya hay sesión resuelta.
  useEffect(() => {
    if (!token) return

    let cancelled = false

    api
      .listTasks(token)
      .then((data) => {
        if (!cancelled) setTasks(data)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(
          error instanceof ApiError
            ? error.message
            : 'No se pudo cargar la lista de tareas.',
        )
      })

    return () => {
      cancelled = true
    }
  }, [token])

  if (!token) return null

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault()

    return submit(async () => {
      const task = await api.createTask({ title }, token)
      setTasks((current) => [...(current ?? []), task])
      setTitle('')
    })
  }

  const handleStatusChange = (task: Task, status: TaskStatus) => {
    const previousStatus = task.status
    setStatusError(null)
    setTasks(
      (current) =>
        current?.map((item) =>
          item.id === task.id ? { ...item, status } : item,
        ) ?? current,
    )

    api.updateTask(task.id, { status }, token).catch((error: unknown) => {
      setTasks(
        (current) =>
          current?.map((item) =>
            item.id === task.id ? { ...item, status: previousStatus } : item,
          ) ?? current,
      )
      setStatusError(
        error instanceof ApiError
          ? error.message
          : 'No se pudo actualizar el estado de la tarea.',
      )
    })
  }

  const isEmpty = tasks !== null && tasks.length === 0

  return (
    <div className="bg-muted/40 min-h-svh p-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold">Tareas del equipo</h1>
          <p className="text-muted-foreground text-sm">
            Una sola lista, compartida por todo el equipo.
          </p>
        </div>

        {loadError && (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
        )}

        {statusError && (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertDescription>{statusError}</AlertDescription>
          </Alert>
        )}

        {tasks === null && !loadError ? (
          <FullScreenLoader />
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>
                  {isEmpty ? 'Todavía no hay tareas' : 'Crear una tarea'}
                </CardTitle>
                {isEmpty && (
                  <CardDescription>
                    Esta es la lista compartida del equipo. Creá la primera
                    escribiendo solo su título.
                  </CardDescription>
                )}
              </CardHeader>

              <CardContent>
                <form
                  onSubmit={handleCreate}
                  className="flex items-start gap-2"
                  noValidate
                >
                  <div className="flex-1">
                    <Label htmlFor="title" className="sr-only">
                      Título
                    </Label>
                    <Input
                      id="title"
                      name="title"
                      placeholder="¿En qué estás trabajando?"
                      required
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      aria-invalid={Boolean(fieldErrors.title)}
                      aria-describedby={
                        fieldErrors.title ? 'title-error' : undefined
                      }
                    />
                    <FieldError id="title-error" message={fieldErrors.title} />
                  </div>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Creando…' : 'Crear tarea'}
                  </Button>
                </form>
                {formError && (
                  <p className="text-destructive mt-2 text-sm">{formError}</p>
                )}
              </CardContent>
            </Card>

            {!isEmpty && (
              <Card>
                <CardContent className="divide-y p-0">
                  {tasks?.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-4 px-6 py-4"
                    >
                      <Link to={`/tasks/${task.id}`} className="min-w-0">
                        <p className="truncate font-medium">{task.title}</p>
                        <p className="text-muted-foreground truncate text-sm">
                          {task.assignee.fullName ?? 'Sin nombre'}
                        </p>
                      </Link>

                      <select
                        value={task.status}
                        onChange={(event) =>
                          handleStatusChange(
                            task,
                            event.target.value as TaskStatus,
                          )
                        }
                        aria-label={`Estado de "${task.title}"`}
                        className="border-input bg-transparent focus-visible:ring-ring/50 h-9 shrink-0 rounded-md border px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
