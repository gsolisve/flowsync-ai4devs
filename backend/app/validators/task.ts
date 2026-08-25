import vine from '@vinejs/vine'

const status = () => vine.enum(['pending', 'in_progress', 'done'] as const)

const dueDate = () =>
  vine
    .date({ formats: ['YYYY-MM-DD'] })
    .nullable()
    .optional()

/**
 * Validator to use when creating a task. Solo se pide el título y,
 * opcionalmente, una fecha de vencimiento: el responsable y el estado los
 * fija el controlador a partir de la sesión.
 */
export const createTaskValidator = vine.create({
  title: vine.string().trim().minLength(1),
  dueDate: dueDate(),
})

/**
 * Validator to use when updating a task's status and/or due date.
 */
export const updateTaskValidator = vine.create({
  status: status().optional(),
  dueDate: dueDate(),
})
