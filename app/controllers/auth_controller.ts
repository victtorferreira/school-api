// app/controllers/auth_controller.ts
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import JwtService from '#services/jwt_service'

export default class AuthController {
  public async register({ request, response }: HttpContext) {
    try {
      const data = request.only(['name', 'email', 'registration', 'birth_date', 'role', 'password'])

      if (
        !data.name ||
        !data.email ||
        !data.registration ||
        !data.birth_date ||
        !data.role ||
        !data.password
      ) {
        return response.badRequest({
          error:
            'Todos os campos são obrigatórios: nome, email, matrícula, data de nascimento, role e senha',
        })
      }

      if (!['student', 'teacher'].includes(data.role)) {
        return response.badRequest({
          error: 'Role deve ser "student" ou "teacher"',
        })
      }

      const existingUser = await User.findBy('email', data.email)
      if (existingUser) {
        return response.conflict({ error: 'Email já cadastrado' })
      }

      const existingRegistration = await User.findBy('registration', data.registration)
      if (existingRegistration) {
        return response.conflict({ error: 'Matrícula já cadastrada' })
      }

      const user = await User.create({
        ...data,
        birth_date: DateTime.fromISO(data.birth_date),
        password: data.password,
      })

      return response.created({
        message: `${data.role === 'student' ? 'Aluno' : 'Professor'} cadastrado com sucesso`,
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
      console.error('Erro no registro:', error)
      return response.badRequest({ error: 'Erro ao criar usuário' })
    }
  }

  public async login({ request, response }: HttpContext) {
    try {
      const { email, password } = request.only(['email', 'password'])

      if (!email || !password) {
        return response.badRequest({ error: 'Email e senha são obrigatórios' })
      }

      const user = await User.findBy('email', email)
      if (!user) {
        return response.unauthorized({ error: 'Credenciais inválidas' })
      }

      const isPasswordValid = await hash.verify(user.password, password)
      if (!isPasswordValid) {
        return response.unauthorized({ error: 'Credenciais inválidas' })
      }

      const tokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      }

      const accessToken = JwtService.generateToken(tokenPayload)

      return response.ok({
        message: 'Login realizado com sucesso',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          registration: user.registration,
          birthDate: user.birth_date.toISODate(),
          role: user.role,
        },
        accessToken: accessToken,
      })
    } catch (error) {
      console.error('Erro no login:', error)
      return response.internalServerError({ error: 'Erro interno no servidor' })
    }
  }
}
