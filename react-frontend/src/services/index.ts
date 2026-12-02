import { LocalTaskApi } from './taskApi'
import type { TaskApi } from './taskApi'

export type { TaskApi } from './taskApi'
export { HttpTaskApi, LocalTaskApi } from './taskApi'

export const taskApi: TaskApi = new LocalTaskApi()
