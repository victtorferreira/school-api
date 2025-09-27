import User from '#models/user'
import { defineConfig } from '@adonisjs/auth'
import { tokensGuard, tokensUserProvider } from '@adonisjs/auth/access_tokens'

const authConfig = defineConfig({
  default: 'api',
  guards: {
    api: tokensGuard({
      provider: tokensUserProvider({
        model: (() => User) as any,
        tokens: 'accessTokens',
      }),
    }),
  },
})

export default authConfig
