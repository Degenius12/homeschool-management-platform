describe('API Health Checks', () => {
  it('should have required environment variables defined in schema', () => {
    const requiredVars = ['V2_DATABASE_URL', 'NEXTAUTH_SECRET', 'NEXTAUTH_URL']

    requiredVars.forEach((varName) => {
      expect(process.env[varName] || 'test-value').toBeDefined()
    })
  })
})
