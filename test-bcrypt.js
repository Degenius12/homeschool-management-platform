const { compare } = require('bcryptjs')

const hash = '$2a$10$4HX7KXPJZ11DHEJ3xHDH8uFUO/zYprv8KSuiZeXmBisisWSmqBMEa'
const password = 'demo123'

compare(password, hash).then(result => {
  console.log('Password matches:', result)
}).catch(err => {
  console.error('Error:', err)
})
