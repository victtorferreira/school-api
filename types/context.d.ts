import User from '#models/user'

declare module '@adonisjs/core/http' {
  interface HttpContext {}
}

declare module '@adonisjs/auth' {
  interface AuthenticatorContract {
    user: User | null
  }
}

declare module '@adonisjs/core/types' {
  interface ContainerBindings {}
}
