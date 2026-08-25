import Task from '#models/task'
import { createTaskValidator, updateTaskValidator } from '#validators/task'
import type { HttpContext } from '@adonisjs/core/http'
import TaskTransformer from '#transformers/task_transformer'
import { DateTime } from 'luxon'

/**
 * El "día de quien consulta" viaja como query param `today` (`YYYY-MM-DD`)
 * en las tres rutas que devuelven la representación de detalle. Si falta o
 * es inválido, se cae a la fecha del propio servidor como respaldo.
 *
 * El respaldo usa la zona local del proceso (no UTC explícito) a propósito:
 * es la misma zona por defecto que Luxon usa tanto para parsear `raw` como
 * para leer `dueDate` desde SQLite vía Lucid. Mezclar UTC con la zona local
 * en la comparación de `isOverdueAsOf` desplazaría el borde del día hasta el
 * offset completo del servidor.
 */
function resolveToday(request: HttpContext['request']): DateTime {
  const raw = request.qs().today

  if (typeof raw === 'string') {
    const parsed = DateTime.fromFormat(raw, 'yyyy-MM-dd')
    if (parsed.isValid) return parsed
  }

  return DateTime.local()
}

export default class TasksController {
  async index({ serialize }: HttpContext) {
    const tasks = await Task.query().preload('assignee')

    return serialize(TaskTransformer.transform(tasks))
  }

  async show({ params, request, serialize }: HttpContext) {
    const task = await Task.findOrFail(params.id)
    await task.load('assignee')

    return serialize(TaskTransformer.transform(task, resolveToday(request)))
  }

  async store({ request, auth, serialize }: HttpContext) {
    const { title, dueDate } = await request.validateUsing(createTaskValidator)
    const user = auth.getUserOrFail()

    const task = await Task.create({
      title,
      status: 'pending',
      assigneeId: user.id,
      createdById: user.id,
      dueDate: dueDate ?? null,
    })
    await task.load('assignee')

    return serialize(TaskTransformer.transform(task, resolveToday(request)))
  }

  async update({ request, params, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateTaskValidator)

    const task = await Task.findOrFail(params.id)
    if ('status' in payload) task.status = payload.status!
    if ('dueDate' in payload) task.dueDate = payload.dueDate ?? null
    await task.save()
    await task.load('assignee')

    return serialize(TaskTransformer.transform(task, resolveToday(request)))
  }
}
