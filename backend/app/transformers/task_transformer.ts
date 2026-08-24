import type Task from '#models/task'
import { BaseTransformer } from '@adonisjs/core/transformers'
import type { DateTime } from 'luxon'

/**
 * `today` solo llega cuando se transforma para una lectura individual,
 * creación o actualización: es lo que activa `dueDate`/`isOverdue` en la
 * respuesta. La lista (`index`) transforma sin pasarlo y se queda sin ellos.
 */
export default class TaskTransformer extends BaseTransformer<Task> {
  #today?: DateTime

  constructor(resource: Task, today?: DateTime) {
    super(resource)
    this.#today = today
  }

  toObject() {
    return {
      ...this.pick(this.resource, ['id', 'title', 'status', 'createdAt', 'updatedAt']),
      assignee: this.pick(this.resource.assignee, ['id', 'fullName', 'initials']),
      ...this.when(this.#today !== undefined, () => ({
        dueDate: this.resource.dueDate?.toFormat('yyyy-MM-dd') ?? null,
        isOverdue: this.resource.isOverdueAsOf(this.#today as DateTime),
      })),
    }
  }
}
