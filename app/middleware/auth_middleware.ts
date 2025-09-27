import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class AuthMiddleware {
  public async handle(ctx: HttpContext, next: NextFn) {
    try {
      const auth = ctx.auth as any
      await auth.use('api').authenticate()

      await next()
    } catch (error) {
      return ctx.response.unauthorized({ error: 'Acesso não autorizado' })
    }
  }
}
