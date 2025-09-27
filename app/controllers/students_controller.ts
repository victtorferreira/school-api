// app/controllers/students_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'

export default class StudentsController {
  public async me({ response, authenticatedUser }: HttpContext) {
    try {
      const user = authenticatedUser as User

      if (!user) {
        return response.unauthorized({ error: 'Usuário não autenticado' })
      }

      if (user.role !== 'student') {
        return response.forbidden({
          error: 'Acesso permitido apenas para estudantes',
        })
      }

      return response.ok({
        id: user.id,
        name: user.name,
        email: user.email,
        registration: user.registration,
        birthDate: user.birth_date.toISODate(),
        role: user.role,
      })
    } catch (error) {
      console.error('Erro no students/me:', error)
      return response.internalServerError({ error: 'Erro interno no servidor' })
    }
  }

  public async update({ request, response, authenticatedUser }: HttpContext) {
    try {
      const user = authenticatedUser as User

      if (!user) {
        return response.unauthorized({ error: 'Usuário não autenticado' })
      }

      if (user.role !== 'student') {
        return response.forbidden({
          error: 'Acesso permitido apenas para estudantes',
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
          birthDate: user.birth_date.toISODate(),
          role: user.role,
        },
      })
    } catch (error) {
      return response.badRequest({ error: 'Erro ao atualizar dados' })
    }
  }

  public async destroy({ response, authenticatedUser }: HttpContext) {
    try {
      const user = authenticatedUser as User

      if (!user) {
        return response.unauthorized({ error: 'Usuário não autenticado' })
      }

      if (user.role !== 'student') {
        return response.forbidden({
          error: 'Acesso permitido apenas para estudantes',
        })
      }

      await user.delete()

      return response.ok({ message: 'Conta excluída com sucesso' })
    } catch (error) {
      return response.badRequest({ error: 'Erro ao excluir conta' })
    }
  }

  public async myRooms({ authenticatedUser, response }: HttpContext) {
    try {
      const student = authenticatedUser as User

      if (!student) {
        return response.unauthorized({ error: 'Usuário não autenticado' })
      }

      if (student.role !== 'student') {
        return response.forbidden({
          error: 'Acesso permitido apenas para estudantes',
        })
      }

      await student.load('studentRooms', (query) => {
        query.preload('teacher')
      })

      const result = {
        student_name: student.name,
        rooms: student.studentRooms.map((room) => ({
          professor_name: room.teacher.name,
          room_number: room.number,
        })),
      }

      return response.ok(result)
    } catch (error) {
      console.error('Erro em myRooms:', error)
      return response.badRequest({ error: 'Erro ao carregar salas' })
    }
  }
}
