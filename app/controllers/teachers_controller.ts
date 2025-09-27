import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'

export default class TeachersController {
  public async me({ response, authenticatedUser }: HttpContext) {
    try {
      const user = authenticatedUser as User

      if (!user) {
        return response.unauthorized({ error: 'Usuário não autenticado' })
      }

      if (user.role !== 'teacher') {
        return response.forbidden({
          error: 'Acesso permitido apenas para professores',
        })
      }

      return response.ok({
        id: user.id,
        name: user.name,
        email: user.email,
        registration: user.registration,
        birth_date: user.birth_date.toISODate(),
        role: user.role,
      })
    } catch (error) {
      return response.internalServerError({ error: 'Erro interno no servidor' })
    }
  }

  public async update({ authenticatedUser, request, response }: HttpContext) {
    try {
      const user = authenticatedUser as User

      if (!user) {
        return response.unauthorized({ error: 'Usuário não autenticado' })
      }

      if (user.role !== 'teacher') {
        return response.forbidden({
          error: 'Acesso permitido apenas para professores',
        })
      }

      const data = request.only(['name', 'email', 'registration', 'birth_date', 'password'])

      if (data.password) {
        data.password = await hash.make(data.password)
      }
      user.merge(data)
      await user.save()

      return response.ok({
        message: 'Dados atualizados com sucesso',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          registration: user.registration,
          birth_date: user.birth_date.toISODate(),
          role: user.role,
        },
      })
    } catch (error) {
      return response.badRequest({ error: 'Erro ao atualizar dados' })
    }
  }

  public async destroy({ authenticatedUser, response }: HttpContext) {
    try {
      const user = authenticatedUser as User
      if (!user) {
        return response.unauthorized({ error: 'Usuário não autenticado' })
      }

      if (user.role !== 'teacher') {
        return response.forbidden({
          error: 'Acesso permitido apenas para professores',
        })
      }
      await user.delete()

      return response.ok({ message: 'Conta excluída com sucesso' })
    } catch (error) {
      return response.badRequest({ error: 'Erro ao excluir conta' })
    }
  }
}
