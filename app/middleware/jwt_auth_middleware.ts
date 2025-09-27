import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import User from '#models/user'
import JwtService from '#services/jwt_service'

declare module '@adonisjs/core/http' {
  interface HttpContext {
    authenticatedUser?: User
  }
}

export default class JwtAuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    try {
      console.log('=== JWT AUTH MIDDLEWARE ===')
      const authorizationHeader = ctx.request.header('authorization')
      console.log('Authorization header:', authorizationHeader)

      if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
        return ctx.response.unauthorized({ error: 'Token não fornecido' })
      }

      const token = authorizationHeader.replace('Bearer ', '').trim()
      console.log('Token extracted:', token)

      const decoded = JwtService.verifyToken(token)
      console.log('Decoded JWT:', decoded)

      if (!decoded.userId) {
        return ctx.response.unauthorized({ error: 'Token inválido: userId não encontrado' })
      }

      const user = await User.find(decoded.userId)
      if (!user) {
        return ctx.response.unauthorized({ error: 'Usuário não encontrado' })
      }

      console.log('User found via JWT:', user.id, user.name)
      ctx.authenticatedUser = user

      await next()
    } catch (error) {
      console.error('Erro no JWT auth middleware:', error)

      if (error.message.includes('expired')) {
        return ctx.response.unauthorized({ error: 'Token expirado' })
      }

      return ctx.response.unauthorized({ error: 'Token inválido' })
    }
  }
}
