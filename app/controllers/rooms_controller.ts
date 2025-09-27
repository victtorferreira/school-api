// app/controllers/rooms_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import Room from '#models/room'
import User from '#models/user'

export default class RoomsController {
  public async store({ authenticatedUser, request, response }: HttpContext) {
    try {
      const teacher = authenticatedUser as User

      if (!teacher) {
        return response.unauthorized({ error: 'Usuário não autenticado' })
      }

      if (teacher.role !== 'teacher') {
        return response.forbidden({ error: 'Acesso permitido apenas para professores' })
      }

      const data = request.only(['number', 'capacity', 'available'])

      if (!data.number || !data.capacity) {
        return response.badRequest({
          error: 'Número da sala e capacidade são obrigatórios',
        })
      }

      const existingRoom = await Room.query()
        .where('number', data.number)
        .where('teacher_id', teacher.id)
        .first()

      if (existingRoom) {
        return response.conflict({
          error: 'Você já possui uma sala com este número',
        })
      }

      const room = await Room.create({
        ...data,
        teacherId: teacher.id,
        available: data.available ?? true,
      })

      return response.created(room.serialize())
    } catch (error) {
      console.error('Erro ao criar sala:', error)
      return response.badRequest({ error: 'Erro ao criar sala' })
    }
  }

  public async update({ authenticatedUser, request, response, params }: HttpContext) {
    try {
      const teacher = authenticatedUser as User

      if (!teacher || teacher.role !== 'teacher') {
        return response.forbidden({ error: 'Acesso permitido apenas para professores' })
      }

      const room = await Room.find(params.id)
      if (!room) {
        return response.notFound({ error: 'Sala não encontrada' })
      }

      if (room.teacherId !== teacher.id) {
        return response.forbidden({
          error: 'Você só pode editar suas próprias salas',
        })
      }

      const data = request.only(['number', 'capacity', 'available'])

      room.merge(data)
      await room.save()

      return response.ok(room.serialize())
    } catch (error) {
      console.error('Erro ao atualizar sala:', error)
      return response.badRequest({ error: 'Erro ao atualizar sala' })
    }
  }

  public async destroy({ authenticatedUser, response, params }: HttpContext) {
    try {
      const teacher = authenticatedUser as User

      if (!teacher || teacher.role !== 'teacher') {
        return response.forbidden({ error: 'Acesso permitido apenas para professores' })
      }

      const room = await Room.find(params.id)
      if (!room) {
        return response.notFound({ error: 'Sala não encontrada' })
      }

      if (room.teacherId !== teacher.id) {
        return response.forbidden({
          error: 'Você só pode excluir suas próprias salas',
        })
      }

      await room.delete()
      return response.ok({ message: 'Sala excluída com sucesso' })
    } catch (error) {
      console.error('Erro ao excluir sala:', error)
      return response.badRequest({ error: 'Erro ao excluir sala' })
    }
  }

  public async show({ authenticatedUser, response, params }: HttpContext) {
    try {
      const teacher = authenticatedUser as User

      if (!teacher || teacher.role !== 'teacher') {
        return response.forbidden({ error: 'Acesso permitido apenas para professores' })
      }

      const room = await Room.query()
        .where('id', params.id)
        .where('teacher_id', teacher.id)
        .preload('teacher')
        .first()

      if (!room) {
        return response.notFound({ error: 'Sala não encontrada' })
      }

      return response.ok(room.serialize())
    } catch (error) {
      console.error('Erro ao consultar sala:', error)
      return response.badRequest({ error: 'Erro ao consultar sala' })
    }
  }

  public async index({ authenticatedUser, response }: HttpContext) {
    try {
      const teacher = authenticatedUser as User

      if (!teacher || teacher.role !== 'teacher') {
        return response.forbidden({ error: 'Acesso permitido apenas para professores' })
      }

      const rooms = await Room.query().where('teacher_id', teacher.id).preload('students')

      return response.ok(
        rooms.map((room) => ({
          ...room.serialize(),
          studentsCount: room.students.length,
        }))
      )
    } catch (error) {
      console.error('Erro ao listar salas:', error)
      return response.badRequest({ error: 'Erro ao listar salas' })
    }
  }

  public async listStudents({ authenticatedUser, response, params }: HttpContext) {
    try {
      const teacher = authenticatedUser as User

      if (!teacher || teacher.role !== 'teacher') {
        return response.forbidden({ error: 'Acesso permitido apenas para professores' })
      }

      const room = await Room.query()
        .where('id', params.id)
        .where('teacher_id', teacher.id)
        .preload('students')
        .first()

      if (!room) {
        return response.notFound({ error: 'Sala não encontrada' })
      }

      return response.ok({
        room: {
          id: room.id,
          number: room.number,
          capacity: room.capacity,
          available: room.available,
          studentsCount: room.students.length,
        },
        students: room.students.map((student) => ({
          id: student.id,
          name: student.name,
          email: student.email,
          registration: student.registration,
          birth_date: student.birth_date,
        })),
      })
    } catch (error) {
      console.error('Erro ao listar alunos da sala:', error)
      return response.badRequest({ error: 'Erro ao listar alunos da sala' })
    }
  }
}
