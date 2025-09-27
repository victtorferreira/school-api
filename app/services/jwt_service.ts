import jwt from 'jsonwebtoken'

interface JwtPayload {
  userId: number
  email: string
  role: string
  name: string
  iat?: number
  exp?: number
}

export default class JwtService {
  private static readonly secret: jwt.Secret =
    process.env.JWT_SECRET || 'school_api_secret_key_2024'
  private static readonly expiresIn: jwt.SignOptions['expiresIn'] = '30d'

  static generateToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
    const options: jwt.SignOptions = {
      expiresIn: this.expiresIn,
      algorithm: 'HS256',
    }

    return jwt.sign(payload, this.secret, options)
  }

  static verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, this.secret) as JwtPayload
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('Token expirado')
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('Token inválido')
      }
      throw new Error('Erro ao verificar token')
    }
  }

  static decodeToken(token: string): JwtPayload | null {
    return jwt.decode(token) as JwtPayload | null
  }

  static isTokenExpired(token: string): boolean {
    try {
      this.verifyToken(token)
      return false
    } catch (error) {
      return error instanceof jwt.TokenExpiredError
    }
  }
}
