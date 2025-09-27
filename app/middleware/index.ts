export const auth = () => {
  return () => import('#middleware/auth_middleware')
}

export const role = (roles: string[]) => {
  return () =>
    import('#middleware/role_middleware').then((m) => ({
      default: {
        handle: (ctx: any, next: any) => new m.default().handle(ctx, next, { roles }),
      },
    }))
}
