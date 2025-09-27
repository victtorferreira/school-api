import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import User from '#models/user'

declare module '@adonisjs/core/http' {
  interface HttpContext {
    authenticatedUser?: User
  }
}

export default class SimpleAuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    try {
      const authorizationHeader = ctx.request.header('authorization')

      if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
        return ctx.response.unauthorized({ error: 'Token não fornecido' })
      }

      const token = authorizationHeader.replace('Bearer ', '').trim()

      if (!token.startsWith('school_api_token_')) {
        return ctx.response.unauthorized({ error: 'Token inválido' })
      }

      const parts = token.split('_')
      if (parts.length < 4) {
        return ctx.response.unauthorized({ error: 'Token malformado' })
      }

      const userId = Number.parseInt(parts[3])

      if (Number.isNaN(userId)) {
        return ctx.response.unauthorized({ error: 'ID de usuário inválido no token' })
      }

      const user = await User.find(userId)
      if (!user) {
        return ctx.response.unauthorized({ error: 'Usuário não encontrado' })
      }

      ctx.authenticatedUser = user

      await next()
    } catch (error) {
      return ctx.response.unauthorized({ error: 'Erro de autenticação' })
    }
  }
}
