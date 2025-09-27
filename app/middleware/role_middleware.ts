import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import User from '#models/user'

interface RoleOptions {
  roles: string[]
}

export default class RoleMiddleware {
  async handle(ctx: HttpContext, next: NextFn, options: RoleOptions) {
    const { auth, response } = ctx

    if (!auth.user) {
      return response.unauthorized({ error: 'Usuário não autenticado' })
    }

    const user = auth.user as User

    if (!options.roles.includes(user.role)) {
      return response.forbidden({
        error: `Acesso negado. Role requerida: ${options.roles.join(', ')}`,
      })
    }

    await next()
  }
}
